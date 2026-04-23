
const { json, readDb, requireAdmin } = require('./_lib/db');
exports.handler = async (event) => {
  const admin = requireAdmin({ headers: { get: (name) => event.headers[name.toLowerCase()] || event.headers[name] || '' } });
  if (!admin) return json({ ok: false, message: 'Admin authentication required.' }, 401);
  const db = await readDb();
  return json({ ok: true, subscribers: db.subscribers.slice().reverse() });
};
