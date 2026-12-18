// Pure matching and recovery logic, shared by screens and tests.
const clean = (v) =>
  String(v ?? '')
    .toLowerCase()
    .trim();
const words = (v) =>
  new Set(
    clean(v)
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 2),
  );
const overlap = (a, b) => {
  const x = words(a),
    y = words(b);
  if (!x.size || !y.size) return 0;
  return [...x].filter((w) => y.has(w)).length / new Set([...x, ...y]).size;
};
export function rankMatches(item, items) {
  return items
    .filter(
      (i) =>
        i.id !== item.id &&
        i.type !== item.type &&
        i.status === 'open' &&
        item.status === 'open' &&
        i.category === item.category,
    )
    .map((i) => {
      const factors = [
        ['Category', 30],
        ['Campus location', clean(i.location) === clean(item.location) ? 20 : 0],
        ['Title keywords', Math.round(20 * overlap(i.title, item.title))],
        ['Description keywords', Math.round(10 * overlap(i.description, item.description))],
        ['Color', clean(i.color) && clean(i.color) === clean(item.color) ? 5 : 0],
        ['Brand', clean(i.brand) && clean(i.brand) === clean(item.brand) ? 5 : 0],
        ['Date proximity', Math.abs(Date.parse(i.date) - Date.parse(item.date)) <= 3 * 86400000 ? 10 : 0],
      ];
      return {
        item: i,
        score: factors.reduce((s, f) => s + f[1], 0),
        reasons: factors.filter((f) => f[1] > 0).map((f) => f[0]),
      };
    })
    .sort((a, b) => b.score - a.score);
}
export const initialRecovery = { claims: [], messages: [], notices: [], flags: [] };
const note = (id, email, text, itemId, at) => ({ id, email, text, itemId, at, read: false });
export function recoveryReducer(state, action) {
  const { type, actor, item, at, id } = action;
  if (type === 'hydrate') return { ...initialRecovery, ...action.value };
  if (type === 'reset') return initialRecovery;
  if (type === 'claim') {
    if (
      !item ||
      item.status !== 'open' ||
      item.type !== 'found' ||
      item.ownerEmail === actor ||
      !actor ||
      action.proof.trim().length < 8 ||
      state.claims.some((c) => c.itemId === item.id && c.claimant === actor && c.status !== 'rejected')
    )
      return state;
    const claim = {
      id,
      itemId: item.id,
      title: item.title,
      owner: item.ownerEmail,
      claimant: actor,
      proof: action.proof.trim(),
      status: 'pending',
      at,
    };
    return {
      ...state,
      claims: [claim, ...state.claims],
      notices: [note(id + '_n', item.ownerEmail, 'New ownership claim: ' + item.title, item.id, at), ...state.notices],
    };
  }
  if (type === 'decision') {
    const c = state.claims.find((x) => x.id === id);
    if (
      !c ||
      actor !== c.owner ||
      !item ||
      item.id !== c.itemId ||
      item.ownerEmail !== actor ||
      !['approved', 'rejected', 'returned'].includes(action.status)
    )
      return state;
    if (
      action.status === 'returned'
        ? c.status !== 'approved' || item.status !== 'resolved'
        : c.status !== 'pending' || item.status !== 'open'
    )
      return state;
    if (
      action.status === 'approved' &&
      state.claims.some((x) => x.itemId === c.itemId && ['approved', 'returned'].includes(x.status))
    )
      return state;
    const claims = state.claims.map((x) =>
      x.id === id
        ? { ...x, status: action.status }
        : x.itemId === c.itemId && action.status === 'approved' && x.status === 'pending'
          ? { ...x, status: 'rejected' }
          : x,
    );
    return {
      ...state,
      claims,
      notices: [
        note(id + '_' + action.status, c.claimant, 'Claim ' + action.status + ': ' + c.title, c.itemId, at),
        ...state.notices,
      ],
    };
  }
  if (type === 'message') {
    if (!item || !actor || actor === action.recipient || !action.recipient || !action.text.trim()) return state;
    if (actor !== item.ownerEmail && action.recipient !== item.ownerEmail) return state;
    const m = {
      id,
      itemId: item.id,
      title: item.title,
      sender: actor,
      recipient: action.recipient,
      text: action.text.trim().slice(0, 500),
      at,
    };
    return {
      ...state,
      messages: [...state.messages, m],
      notices: [note(id + '_n', m.recipient, 'New message about ' + item.title, item.id, at), ...state.notices],
    };
  }
  if (type === 'matchNotices') {
    const existing = new Set(state.notices.map((n) => n.id));
    const added = action.matches.filter((m) => !existing.has(m.id));
    return added.length ? { ...state, notices: [...added, ...state.notices] } : state;
  }
  if (type === 'read')
    return { ...state, notices: state.notices.map((n) => (n.email === actor ? { ...n, read: true } : n)) };
  if (type === 'flag') {
    if (
      !item ||
      !actor ||
      item.ownerEmail === actor ||
      !action.reason.trim() ||
      state.flags.some((f) => f.itemId === item.id && f.actor === actor && f.status === 'open')
    )
      return state;
    return {
      ...state,
      flags: [
        { id, itemId: item.id, title: item.title, actor, reason: action.reason.trim(), status: 'open', at },
        ...state.flags,
      ],
    };
  }
  if (type === 'moderate' && action.admin === true)
    return { ...state, flags: state.flags.map((f) => (f.id === id ? { ...f, status: action.status } : f)) };
  return state;
}
export function getMetrics(items) {
  const active = items.filter((i) => i.status === 'open'),
    returned = items.filter((i) => i.status === 'resolved').length;
  return {
    total: items.length,
    lost: active.filter((i) => i.type === 'lost').length,
    found: active.filter((i) => i.type === 'found').length,
    returned,
    rate: items.length ? Math.round((returned / items.length) * 100) : 0,
  };
}
