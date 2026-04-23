
const { json, readDb, requireAdmin } = require('./_lib/db');
exports.handler = async (event) => {
  const admin = requireAdmin({ headers: { get: (name) => event.headers[name.toLowerCase()] || event.headers[name] || '' } });
  if (!admin) return json({ ok: false, message: 'Admin authentication required.' }, 401);
  const db = await readDb();
  const revenue = db.orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);
  return json({
    ok: true,
    admin,
    stats: {
      products: db.products.length,
      subscribers: db.subscribers.length,
      contacts: db.contacts.length,
      customOrders: db.customOrders.length,
      orders: db.orders.length,
      revenue
    },
    latestOrders: db.orders.slice(-5).reverse(),
    latestContacts: db.contacts.slice(-5).reverse(),
    latestCustomOrders: db.customOrders.slice(-5).reverse()
  });
};
