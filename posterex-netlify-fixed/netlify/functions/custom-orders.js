
const { json, makeId, missingFields, parseJsonSafe, readDb, sanitizeEmail, writeDb } = require('./_lib/db');
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json({ ok: false, message: 'Method not allowed.' }, 405);
  const body = parseJsonSafe(event.body);
  const missing = missingFields(['name', 'email', 'theme', 'size'], body);
  if (missing.length) return json({ ok: false, message: `Missing required fields: ${missing.join(', ')}` }, 400);
  const db = await readDb();
  const customOrder = {
    id: makeId('custom'),
    name: String(body.name).trim(),
    email: sanitizeEmail(body.email),
    phone: String(body.phone || '').trim(),
    theme: String(body.theme).trim(),
    size: String(body.size).trim(),
    notes: String(body.notes || '').trim(),
    quantity: Math.max(1, Number(body.quantity || 1)),
    status: 'pending-review',
    createdAt: new Date().toISOString()
  };
  db.customOrders.push(customOrder);
  await writeDb(db);
  return json({ ok: true, message: 'Custom order request submitted successfully.', customOrder }, 201);
};
