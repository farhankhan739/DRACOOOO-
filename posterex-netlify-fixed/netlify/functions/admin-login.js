
const crypto = require('crypto');
const { json, parseJsonSafe, sanitizeEmail, signAdminToken } = require('./_lib/db');
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json({ ok: false, message: 'Method not allowed.' }, 405);
  const body = parseJsonSafe(event.body);
  const email = sanitizeEmail(body.email);
  const password = String(body.password || '');
  const adminEmail = sanitizeEmail(process.env.ADMIN_EMAIL || 'admin@posterex.com');
  const adminPassword = String(process.env.ADMIN_PASSWORD || 'ChangeThisPassword123!');
  if (email !== adminEmail || password !== adminPassword) {
    return json({ ok: false, message: 'Invalid email or password.' }, 401);
  }
  const token = signAdminToken(email);
  return json({ ok: true, message: 'Admin login successful.', admin: { email } }, 200, {
    'set-cookie': `posterex_admin=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800; Secure`
  });
};
