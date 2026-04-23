
const { json, readDb } = require('./_lib/db');
exports.handler = async () => {
  const db = await readDb();
  return json({
    ok: true,
    app: 'Posterex',
    runtime: process.env.NETLIFY ? 'netlify' : 'local',
    counts: {
      products: db.products.length,
      subscribers: db.subscribers.length,
      contacts: db.contacts.length,
      customOrders: db.customOrders.length,
      orders: db.orders.length
    }
  });
};
