
const { json, makeId, missingFields, parseJsonSafe, readDb, sanitizeEmail, writeDb } = require('./_lib/db');
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json({ ok: false, message: 'Method not allowed.' }, 405);
  const body = parseJsonSafe(event.body);
  const missing = missingFields(['customerName', 'email', 'address', 'city', 'items'], body);
  if (missing.length) return json({ ok: false, message: `Missing required fields: ${missing.join(', ')}` }, 400);
  const items = Array.isArray(body.items) ? body.items : [];
  if (!items.length) return json({ ok: false, message: 'Order must contain at least one item.' }, 400);
  const db = await readDb();
  const normalizedItems = [];
  let totalAmount = 0;
  for (const item of items) {
    const product = db.products.find((p) => p.id === item.productId && p.active !== false);
    if (!product) return json({ ok: false, message: `Invalid product: ${item.productId}` }, 400);
    const quantity = Math.max(1, Number(item.quantity || 1));
    const lineTotal = Number(product.price) * quantity;
    totalAmount += lineTotal;
    normalizedItems.push({ productId: product.id, name: product.name, price: Number(product.price), quantity, lineTotal });
  }
  const order = {
    id: makeId('ord'),
    customerName: String(body.customerName).trim(),
    email: sanitizeEmail(body.email),
    phone: String(body.phone || '').trim(),
    address: String(body.address).trim(),
    city: String(body.city).trim(),
    postalCode: String(body.postalCode || '').trim(),
    paymentMethod: String(body.paymentMethod || 'cod').trim(),
    status: 'placed',
    items: normalizedItems,
    totalAmount,
    createdAt: new Date().toISOString()
  };
  db.orders.push(order);
  await writeDb(db);
  return json({ ok: true, message: 'Order placed successfully.', order }, 201);
};
