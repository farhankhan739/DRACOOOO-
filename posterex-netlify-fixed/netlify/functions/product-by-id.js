
const { json, readDb } = require('./_lib/db');
exports.handler = async (event) => {
  const id = event.queryStringParameters?.id;
  if (!id) return json({ ok: false, message: 'Product id is required.' }, 400);
  const db = await readDb();
  const product = db.products.find((p) => p.id === id && p.active !== false);
  if (!product) return json({ ok: false, message: 'Product not found.' }, 404);
  return json({ ok: true, product });
};
