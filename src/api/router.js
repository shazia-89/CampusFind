// A tiny REST "server" written as a pure function.
// The built-in demo server (mockTransport.js) and the real Node.js server
// (server/index.mjs) both use it, so the app behaves the same with either one.
//
// Routes:
//   GET    /health
//   GET    /items            ?type=lost|found  &q=text
//   GET    /items/:id
//   POST   /items
//   PATCH  /items/:id
//   DELETE /items/:id
//
// handleRequest returns { status, body, db } and never mutates the input db.

const EDITABLE = [
  'type',
  'title',
  'category',
  'location',
  'locationDetails',
  'description',
  'date',
  'photoUri',
  'status',
  'contactPhone',
  'verificationQuestion',
  'brand',
  'color',
  'time',
  'contactPreference',
];

function pick(source, keys) {
  const out = {};
  keys.forEach((key) => {
    if (source[key] !== undefined) out[key] = source[key];
  });
  return out;
}

function checkItem(item) {
  if (!['lost', 'found'].includes(item.type)) return 'type must be "lost" or "found"';
  if (typeof item.title !== 'string' || item.title.trim().length < 3) return 'title is too short';
  if (!item.category) return 'category is required';
  if (!item.location) return 'location is required';
  if (!item.ownerEmail) return 'ownerEmail is required';
  if (item.status && !['open', 'resolved'].includes(item.status)) return 'invalid status';
  return null;
}

export function handleRequest(db, method, url, body = null, now = new Date()) {
  const [path, queryString = ''] = url.split('?');
  const parts = path.split('/').filter(Boolean);
  const query = Object.fromEntries(
    queryString
      .split('&')
      .filter(Boolean)
      .map((pair) => pair.split('=').map(decodeURIComponent)),
  );

  if (method === 'GET' && path === '/health') return { status: 200, body: { ok: true }, db };
  if (parts[0] !== 'items' || parts.length > 2) {
    return { status: 404, body: { error: 'Not found' }, db };
  }

  const id = parts[1];
  const index = id ? db.findIndex((item) => item.id === id) : -1;

  if (method === 'GET' && !id) {
    let list = db;
    if (query.type) list = list.filter((item) => item.type === query.type);
    if (query.q) {
      const q = query.q.toLowerCase();
      list = list.filter((item) => `${item.title} ${item.description}`.toLowerCase().includes(q));
    }
    return { status: 200, body: list, db };
  }

  if (method === 'POST' && !id) {
    const timestamp = now.toISOString();
    const item = {
      ...pick(body ?? {}, EDITABLE),
      id: body?.id ?? `itm_${now.getTime().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      ownerName: body?.ownerName ?? '',
      ownerEmail: body?.ownerEmail ?? '',
      status: body?.status ?? 'open',
      history: [{ status: body?.status ?? 'open', at: timestamp }],
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    const problem = checkItem(item);
    if (problem) return { status: 422, body: { error: problem }, db };
    if (db.some((existing) => existing.id === item.id)) {
      return { status: 409, body: { error: 'Item already exists' }, db };
    }
    return { status: 201, body: item, db: [item, ...db] };
  }

  if (!id || index === -1) return { status: 404, body: { error: 'Item not found' }, db };

  if (method === 'GET') return { status: 200, body: db[index], db };

  if (method === 'PATCH') {
    const current = db[index];
    const updated = { ...current, ...pick(body ?? {}, EDITABLE), updatedAt: now.toISOString() };
    // Status timeline: remember every status change with its time.
    if (updated.status !== current.status) {
      updated.history = [...(current.history ?? []), { status: updated.status, at: updated.updatedAt }];
    }
    const problem = checkItem(updated);
    if (problem) return { status: 422, body: { error: problem }, db };
    const next = db.slice();
    next[index] = updated;
    return { status: 200, body: updated, db: next };
  }

  if (method === 'DELETE') {
    return { status: 200, body: { id }, db: db.filter((item) => item.id !== id) };
  }

  return { status: 405, body: { error: 'Method not allowed' }, db };
}
