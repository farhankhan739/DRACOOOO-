
const { json, makeId, missingFields, parseJsonSafe, readDb, sanitizeEmail, writeDb } = require('./_lib/db');
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json({ ok: false, message: 'Method not allowed.' }, 405);
  const body = parseJsonSafe(event.body);
  const missing = missingFields(['name', 'email', 'message'], body);
  if (missing.length) return json({ ok: false, message: `Missing required fields: ${missing.join(', ')}` }, 400);
  const db = await readDb();
  const contact = {
    id: makeId('contact'),
    name: String(body.name).trim(),
    email: sanitizeEmail(body.email),
    phone: String(body.phone || '').trim(),
    subject: String(body.subject || 'General enquiry').trim(),
    message: String(body.message).trim(),
    status: 'new',
    createdAt: new Date().toISOString()
  };
  db.contacts.push(contact);
  await writeDb(db);
  return json({ ok: true, message: 'Message received. Team Posterex will reply soon.', contact }, 201);
};
