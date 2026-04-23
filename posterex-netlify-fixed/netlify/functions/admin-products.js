
const { json, makeId, missingFields, parseJsonSafe, readDb, requireAdmin, writeDb } = require('./_lib/db');
exports.handler = async (event) => {
  const admin = requireAdmin({ headers: { get: (name) => event.headers[name.toLowerCase()] || event.headers[name] || '' } });
  if (!admin) return json({ ok: false, message: 'Admin authentication required.' }, 401);
  if (event.httpMethod !== 'POST') return json({ ok: false, message: 'Method not allowed.' }, 405);
  const body = parseJsonSafe(event.body);
  const missing = missingFields(['name', 'category', 'price'], body);
  if (missing.length) return json({ ok: false, message: `Missing required fields: ${missing.join(', ')}` }, 400);
  const db = await readDb();
  const product = {
    id: makeId('p'),
    name: String(body.name).trim(),
    category: String(body.category).trim(),
    price: Number(body.price),
    badge: String(body.badge || '').trim(),
    description: String(body.description || '').trim(),
    imageStyle: String(body.imageStyle || 'linear-gradient(135deg,#111,#333)'),
    active: body.active !== false,
    featured: Boolean(body.featured),
    stock: Number(body.stock || 0)
  };
  db.products.push(product);
  await writeDb(db);
  return json({ ok: true, message: 'Product created.', product }, 201);
};
