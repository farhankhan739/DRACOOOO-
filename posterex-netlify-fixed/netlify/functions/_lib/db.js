
const path = require('path');
const fs = require('fs/promises');
const crypto = require('crypto');
let blobs;
try {
  blobs = require('@netlify/blobs');
} catch (_err) {
  blobs = null;
}

const DB_KEY = 'posterex-db';
const LOCAL_DB_PATH = path.join(process.cwd(), 'data', 'db.json');
const DEFAULT_DB = {
  users: [],
  subscribers: [],
  contacts: [],
  customOrders: [],
  orders: [],
  products: []
};

async function ensureLocalFile() {
  await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
  try {
    await fs.access(LOCAL_DB_PATH);
  } catch {
    await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), 'utf8');
  }
}

async function readLocalDb() {
  await ensureLocalFile();
  const raw = await fs.readFile(LOCAL_DB_PATH, 'utf8');
  return raw.trim() ? JSON.parse(raw) : structuredClone(DEFAULT_DB);
}

async function writeLocalDb(db) {
  await ensureLocalFile();
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function canUseBlobs() {
  return Boolean(blobs && process.env.NETLIFY);
}

async function readDb() {
  if (canUseBlobs()) {
    const store = blobs.getStore('posterex');
    const raw = await store.get(DB_KEY, { type: 'json' });
    if (raw) return raw;
    await store.setJSON(DB_KEY, DEFAULT_DB);
    return structuredClone(DEFAULT_DB);
  }
  return readLocalDb();
}

async function writeDb(db) {
  if (canUseBlobs()) {
    const store = blobs.getStore('posterex');
    await store.setJSON(DB_KEY, db);
    return;
  }
  await writeLocalDb(db);
}

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...extraHeaders
    }
  });
}

function parseJsonSafe(str) {
  try { return JSON.parse(str || '{}'); } catch { return {}; }
}

function sanitizeEmail(email = '') {
  return String(email).trim().toLowerCase();
}

function missingFields(fields, body) {
  return fields.filter((field) => !String(body[field] ?? '').trim());
}

function makeId(prefix = '') {
  const random = crypto.randomBytes(8).toString('hex');
  return prefix ? `${prefix}_${random}` : random;
}

function getCookieMap(request) {
  const raw = request.headers.get('cookie') || '';
  const pairs = raw.split(';').map((part) => part.trim()).filter(Boolean);
  const out = {};
  for (const pair of pairs) {
    const index = pair.indexOf('=');
    if (index === -1) continue;
    out[pair.slice(0, index)] = decodeURIComponent(pair.slice(index + 1));
  }
  return out;
}

function signAdminToken(email) {
  const secret = process.env.ADMIN_SECRET || 'posterex-netlify-secret';
  const payload = `${email}|${Date.now()}`;
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return Buffer.from(`${payload}|${sig}`).toString('base64url');
}

function verifyAdminToken(token) {
  try {
    const secret = process.env.ADMIN_SECRET || 'posterex-netlify-secret';
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const [email, ts, sig] = decoded.split('|');
    if (!email || !ts || !sig) return null;
    const payload = `${email}|${ts}`;
    const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    if (expected !== sig) return null;
    const age = Date.now() - Number(ts);
    if (!Number.isFinite(age) || age > 1000 * 60 * 60 * 8) return null;
    return { email };
  } catch {
    return null;
  }
}

function requireAdmin(request) {
  const cookies = getCookieMap(request);
  const token = cookies.posterex_admin || '';
  return verifyAdminToken(token);
}

module.exports = {
  DEFAULT_DB,
  json,
  makeId,
  missingFields,
  parseJsonSafe,
  readDb,
  requireAdmin,
  sanitizeEmail,
  signAdminToken,
  writeDb
};
