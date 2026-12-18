import { rankMatches, recoveryReducer, initialRecovery, getMetrics } from '../src/utils/recovery';
const item = {
  id: 'a',
  title: 'Black headphones',
  type: 'found',
  category: 'electronics',
  status: 'open',
  location: 'Library',
  date: '2026-12-17',
  ownerEmail: 'finder@demo',
  description: 'black headphones',
  color: 'black',
  brand: 'Example',
};
const lost = { ...item, id: 'b', type: 'lost', ownerEmail: 'student@demo' };
const act = (state, action) => recoveryReducer(state, { id: 'claim-1', at: '2026-12-17T12:00:00Z', ...action });
describe('recovery workflows', () => {
  it('ranks only complementary open reports of same category', () => {
    expect(
      rankMatches(lost, [item, { ...item, id: 'c', category: 'keys' }, { ...item, id: 'd', status: 'resolved' }]),
    ).toEqual([expect.objectContaining({ score: 100, item })]);
  });
  it('validates ownership proof and rejects self-claims', () => {
    expect(act(initialRecovery, { type: 'claim', item, proof: 'short', actor: 'student@demo' })).toBe(initialRecovery);
    expect(act(initialRecovery, { type: 'claim', item, proof: 'identifying proof', actor: item.ownerEmail })).toBe(
      initialRecovery,
    );
  });
  it('prevents duplicate claims and non-owner review, completes return', () => {
    let s = act(initialRecovery, { type: 'claim', item, proof: 'identifying proof', actor: 'student@demo' });
    expect(s.claims[0].status).toBe('pending');
    expect(s.notices[0].email).toBe(item.ownerEmail);
    expect(act(s, { type: 'claim', item, proof: 'identifying proof', actor: 'student@demo' })).toBe(s);
    expect(act(s, { type: 'decision', item, actor: 'student@demo', status: 'approved' })).toBe(s);
    s = act(s, { type: 'decision', item, actor: item.ownerEmail, status: 'approved' });
    expect(s.claims[0].status).toBe('approved');
    expect(act(s, { type: 'decision', item, actor: item.ownerEmail, status: 'returned' })).toBe(s);
    s = act(s, { type: 'decision', item: { ...item, status: 'resolved' }, actor: item.ownerEmail, status: 'returned' });
    expect(s.claims[0].status).toBe('returned');
    expect(s.notices[0].email).toBe('student@demo');
  });
  it('supports rejected claims and resubmission', () => {
    let s = act(initialRecovery, { type: 'claim', item, proof: 'identifying proof', actor: 'student@demo' });
    s = act(s, { type: 'decision', item, actor: item.ownerEmail, status: 'rejected' });
    expect(s.claims[0].status).toBe('rejected');
    expect(
      act(s, { type: 'claim', id: 'claim-2', item, proof: 'new evidence available', actor: 'student@demo' }).claims,
    ).toHaveLength(2);
  });
  it('stores messages and unread notices per recipient', () => {
    const s = act(initialRecovery, {
      type: 'message',
      item,
      actor: 'student@demo',
      recipient: item.ownerEmail,
      text: 'Meet at library?',
    });
    expect(s.messages).toHaveLength(1);
    expect(s.notices[0].read).toBe(false);
    expect(act(s, { type: 'read', actor: 'student@demo' }).notices[0].read).toBe(false);
    expect(act(s, { type: 'read', actor: item.ownerEmail }).notices[0].read).toBe(true);
  });
  it('deduplicates match notices', () => {
    const n = { id: 'match-x', email: 'student@demo', text: 'Match', read: false };
    const s = act(initialRecovery, { type: 'matchNotices', matches: [n] });
    expect(act(s, { type: 'matchNotices', matches: [n] })).toBe(s);
  });
  it('restricts moderation', () => {
    const s = act(initialRecovery, { type: 'flag', actor: 'student@demo', item, reason: 'Wrong item' });
    expect(act(s, { type: 'moderate', admin: false, status: 'reviewed' })).toBe(s);
    expect(act(s, { type: 'moderate', admin: true, status: 'reviewed' }).flags[0].status).toBe('reviewed');
  });
  it('computes actual report metrics', () =>
    expect(getMetrics([item, lost, { ...item, status: 'resolved' }])).toEqual({
      total: 3,
      lost: 1,
      found: 1,
      returned: 1,
      rate: 33,
    }));
});
