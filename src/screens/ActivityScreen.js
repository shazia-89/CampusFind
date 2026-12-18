import { useState } from 'react';
import { View, Text } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useItems } from '../context/ItemsContext';
import { useRecovery } from '../context/RecoveryContext';
import { useAppTheme } from '../context/ThemeContext';
import { Page, Panel, H, Copy, InlineLink } from '../components/Studio';
import AppButton from '../components/AppButton';
import { confirmAction } from '../utils/dialogs';
import { getMetrics } from '../utils/recovery';
import FormField from '../components/FormField';
import SegmentedControl from '../components/SegmentedControl';

export default function ActivityScreen({ navigation, route }) {
  const { user } = useAuth(),
    { items, updateItem, deleteItem } = useItems(),
    rec = useRecovery(),
    { colors } = useAppTheme();
  const [tab, setTab] = useState(route.params?.tab || 'claims');
  const [thread, setThread] = useState(
    route.params?.itemId ? { itemId: route.params.itemId, peer: route.params.peer } : null,
  );
  const [text, setText] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const mine = rec.claims.filter((c) => c.claimant === user.email || c.owner === user.email);
  const messages = rec.messages.filter((m) => m.sender === user.email || m.recipient === user.email);
  const notices = rec.notices.filter((n) => n.email === user.email);
  const openItem = (id) => {
    const i = items.find((x) => x.id === id);
    if (i) navigation.navigate('ItemDetails', { itemId: id, title: i.title });
    else setError('This report is no longer available.');
  };
  const decide = async (c, status) => {
    const item = items.find((i) => i.id === c.itemId);
    setError('');
    if (!item || item.ownerEmail !== user.email) {
      setError('Only the report owner may review a claim.');
      return;
    }
    if (status === 'returned') {
      setBusy(true);
      try {
        const resolved = await updateItem(item.id, { status: 'resolved' });
        rec.send({ type: 'decision', id: c.id, status, item: resolved });
      } catch (e) {
        setError(e.message || 'Could not update report.');
      } finally {
        setBusy(false);
      }
    } else rec.send({ type: 'decision', id: c.id, status, item });
  };
  const peerMessages = thread
    ? messages.filter((m) => m.itemId === thread.itemId && (m.sender === thread.peer || m.recipient === thread.peer))
    : [];
  const current = thread && items.find((i) => i.id === thread.itemId);
  return (
    <Page title="Activity inbox" subtitle="Ownership claims, conversations and campus updates">
      <SegmentedControl
        value={tab}
        onChange={(v) => {
          setTab(v);
          setError('');
        }}
        options={[
          { id: 'claims', label: 'Claims' },
          { id: 'messages', label: 'Messages' },
          {
            id: 'notices',
            label:
              'Updates' +
              (notices.filter((n) => !n.read).length ? ' (' + notices.filter((n) => !n.read).length + ')' : ''),
          },
          ...(user.role === 'admin' ? [{ id: 'admin', label: 'Admin' }] : []),
        ]}
      />
      {error ? <Copy style={{ color: colors.danger }}>{error}</Copy> : null}
      {!rec.ready ? (
        <Copy>Restoring activity…</Copy>
      ) : tab === 'claims' ? (
        <>
          {mine.length === 0 ? (
            <Panel>
              <H>No claims yet</H>
              <Copy>Open a found report and submit a claim with a detail that proves it is yours.</Copy>
              <InlineLink label="Browse campus" onPress={() => navigation.navigate('Main', { screen: 'Browse' })} />
            </Panel>
          ) : (
            mine.map((c) => (
              <Panel key={c.id}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <H>{c.title}</H>
                  <Text
                    style={{
                      color: c.status === 'rejected' ? colors.lost : colors.primary,
                      fontWeight: '800',
                      textTransform: 'uppercase',
                    }}
                  >
                    {c.status}
                  </Text>
                </View>
                <Copy>{c.owner === user.email ? 'Incoming claim from ' + c.claimant : 'Your claim'}</Copy>
                <Copy>Verification: {c.proof}</Copy>
                <Copy>{new Date(c.at).toLocaleString()}</Copy>
                <InlineLink label="View report" onPress={() => openItem(c.itemId)} />
                {c.owner === user.email && c.status === 'pending' ? (
                  <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
                    <AppButton title="Approve" icon="checkmark" disabled={busy} onPress={() => decide(c, 'approved')} />
                    <AppButton title="Reject" variant="secondary" onPress={() => decide(c, 'rejected')} />
                  </View>
                ) : null}
                {c.owner === user.email && c.status === 'approved' ? (
                  <AppButton
                    title="Confirm return"
                    icon="checkmark-done"
                    loading={busy}
                    onPress={() => decide(c, 'returned')}
                  />
                ) : null}
              </Panel>
            ))
          )}
        </>
      ) : tab === 'messages' ? (
        <>
          {thread ? (
            <Panel>
              <InlineLink
                label="All conversations"
                icon="arrow-back"
                onPress={() => {
                  setThread(null);
                  setText('');
                }}
              />
              <H>{current?.title || 'Unavailable report'}</H>
              <Copy>Conversation with {thread.peer}</Copy>
              {peerMessages.map((m) => (
                <View
                  key={m.id}
                  style={{
                    alignSelf: m.sender === user.email ? 'flex-end' : 'flex-start',
                    backgroundColor: m.sender === user.email ? colors.primary : colors.surfaceAlt,
                    padding: 12,
                    borderRadius: 13,
                    maxWidth: '88%',
                    gap: 4,
                  }}
                >
                  <Text style={{ color: m.sender === user.email ? colors.primaryText : colors.text }}>{m.text}</Text>
                  <Text
                    style={{ fontSize: 11, color: m.sender === user.email ? colors.primaryText : colors.textMuted }}
                  >
                    {new Date(m.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              ))}
              <FormField
                label="Message"
                value={text}
                onChangeText={setText}
                maxLength={500}
                placeholder="Arrange a safe campus handover…"
                multiline
              />
              <AppButton
                title="Send message"
                icon="send"
                disabled={!text.trim() || !current}
                onPress={() => {
                  rec.send({ type: 'message', item: current, recipient: thread.peer, text });
                  setText('');
                }}
              />
            </Panel>
          ) : (
            <>
              {messages.length === 0 ? (
                <Panel>
                  <H>No conversations yet</H>
                  <Copy>Open another student&apos;s report and choose Message.</Copy>
                </Panel>
              ) : (
                <Panel>
                  <H>Conversations</H>
                  {[
                    ...new Map(
                      [...messages].reverse().map((m) => {
                        const peer = m.sender === user.email ? m.recipient : m.sender;
                        return [m.itemId + '|' + peer, { m, peer }];
                      }),
                    ).values(),
                  ].map(({ m, peer }) => (
                    <View key={m.itemId + '|' + peer}>
                      <InlineLink
                        label={m.title + ' · ' + peer}
                        onPress={() => setThread({ itemId: m.itemId, peer })}
                      />
                      <Copy>{m.text}</Copy>
                    </View>
                  ))}
                </Panel>
              )}
            </>
          )}
        </>
      ) : tab === 'notices' ? (
        <>
          <AppButton
            title="Mark all as read"
            variant="secondary"
            icon="checkmark-done"
            disabled={!notices.some((n) => !n.read)}
            onPress={() => rec.send({ type: 'read' })}
          />
          {notices.length ? (
            notices.map((n) => (
              <Panel key={n.id}>
                <H>{n.read ? 'Update' : '● New update'}</H>
                <Copy>{n.text}</Copy>
                <Copy>{new Date(n.at).toLocaleString()}</Copy>
                <InlineLink label="View related report" onPress={() => openItem(n.itemId)} />
              </Panel>
            ))
          ) : (
            <Panel>
              <H>You are all caught up</H>
              <Copy>Match alerts and claim updates will appear here.</Copy>
            </Panel>
          )}
        </>
      ) : user.role === 'admin' ? (
        <>
          <Panel>
            <H>Demo moderation workspace</H>
            <Copy>
              {new Set(items.map((i) => i.ownerEmail)).size} distinct reporter profiles · {getMetrics(items).rate}%
              recovery rate · {getMetrics(items).returned} returned
            </Copy>
            <Copy>Local role preview only. This is not secure production authorization.</Copy>
            <Copy>
              {items.length} reports · {rec.claims.filter((c) => c.status === 'pending').length} pending claims ·{' '}
              {rec.flags.filter((f) => f.status === 'open').length} open flags
            </Copy>
          </Panel>
          {rec.flags.length === 0 ? (
            <Panel>
              <H>No flagged reports</H>
              <Copy>Student-submitted flags will appear here.</Copy>
            </Panel>
          ) : (
            rec.flags.map((f) => (
              <Panel key={f.id}>
                <H>{f.title}</H>
                <Copy>
                  {f.reason} · {f.status}
                </Copy>
                <InlineLink label="Review report" onPress={() => openItem(f.itemId)} />
                {f.status === 'open' ? (
                  <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                    <AppButton
                      title="Dismiss"
                      variant="secondary"
                      onPress={() => rec.send({ type: 'moderate', id: f.id, status: 'dismissed' })}
                    />
                    <AppButton
                      title="Review completed"
                      onPress={() => rec.send({ type: 'moderate', id: f.id, status: 'reviewed' })}
                    />
                    <AppButton
                      title="Remove flagged report"
                      variant="danger"
                      onPress={() =>
                        confirmAction({
                          title: 'Remove report?',
                          message: 'This will delete the flagged report from the demo database.',
                          confirmText: 'Remove',
                          onConfirm: async () => {
                            try {
                              if (user.role !== 'admin') return;
                              await deleteItem(f.itemId);
                              rec.send({ type: 'moderate', id: f.id, status: 'removed' });
                            } catch (e) {
                              setError(e.message || 'Could not remove report.');
                            }
                          },
                        })
                      }
                    />
                  </View>
                ) : null}
              </Panel>
            ))
          )}
        </>
      ) : null}
    </Page>
  );
}
