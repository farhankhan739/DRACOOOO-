
const { json } = require('./_lib/db');
exports.handler = async () => json({ ok: true, message: 'Logged out.' }, 200, {
  'set-cookie': 'posterex_admin=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Secure'
});
