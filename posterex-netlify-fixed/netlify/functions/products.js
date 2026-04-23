
const { json, readDb } = require('./_lib/db');
exports.handler = async (event) => {
  const db = await readDb();
  const params = new URLSearchParams(event.rawQuery || '');
  const category = params.get('category');
  const featured = params.get('featured');
  let products = db.products.filter((p) => p.active !== false);
  if (category) products = products.filter((p) => String(p.category || '').toLowerCase().includes(category.toLowerCase()));
  if (featured === 'true') products = products.filter((p) => p.featured);
  return json({ ok: true, products });
};
