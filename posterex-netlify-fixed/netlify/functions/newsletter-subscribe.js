
const { json, readDb, sanitizeEmail, writeDb, makeId, parseJsonSafe } = require('./_lib/db');
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json({ ok: false, message: 'Method not allowed.' }, 405);
  const body = parseJsonSafe(event.body);
  const email = sanitizeEmail(body.email);
  if (!email || !email.includes('@')) return json({ ok: false, message: 'Please enter a valid email address.' }, 400);
  const db = await readDb();
  if (db.subscribers.find((entry) => entry.email === email)) {
    return json({ ok: true, message: 'You are already subscribed.' });
  }
  db.subscribers.push({ id: makeId('sub'), email, source: 'website-newsletter', subscribedAt: new Date().toISOString() });
  await writeDb(db);
  return json({ ok: true, message: 'Subscribed successfully. Your 20% off welcome offer is active.' }, 201);
};
