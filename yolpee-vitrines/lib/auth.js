'use strict';
// Mots de passe (scrypt + sel), session par cookie signé (HMAC), limitation des tentatives.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const store = require('./store');

const SECRET_FILE = path.join(store.DATA, 'secret.key');
let SECRET;
try { SECRET = fs.readFileSync(SECRET_FILE, 'utf8').trim(); } catch (_) { SECRET = ''; }
if (SECRET.length < 32) {
  SECRET = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(SECRET_FILE, SECRET, { mode: 0o600 });
}

const COOKIE = 'yv_session';
const MAX_AGE = 30 * 24 * 3600; // 30 jours

function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return 'scrypt$' + salt.toString('hex') + '$' + hash.toString('hex');
}
function checkPassword(pw, stored) {
  const [kind, saltHex, hashHex] = String(stored).split('$');
  if (kind !== 'scrypt' || !saltHex || !hashHex) return false;
  const hash = crypto.scryptSync(pw, Buffer.from(saltHex, 'hex'), 64, { N: 16384, r: 8, p: 1 });
  const ref = Buffer.from(hashHex, 'hex');
  return ref.length === hash.length && crypto.timingSafeEqual(ref, hash);
}
// mot de passe fictif pour garder le même temps de réponse quand l'email est inconnu
const DUMMY = hashPassword(crypto.randomBytes(8).toString('hex'));

const sign = v => crypto.createHmac('sha256', SECRET).update(v).digest('base64url');
function makeCookie(user, secure) {
  // la version du compte invalide les anciennes sessions (déconnexion partout, suppression)
  const v = `${user.id}.${user.sv}.${Math.floor(Date.now() / 1000) + MAX_AGE}`;
  return `${COOKIE}=${v}.${sign(v)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}${secure ? '; Secure' : ''}`;
}
const clearCookie = secure => `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? '; Secure' : ''}`;

function parseCookies(h) {
  const out = {};
  String(h || '').split(';').forEach(p => { const i = p.indexOf('='); if (i > 0) out[p.slice(0, i).trim()] = p.slice(i + 1).trim(); });
  return out;
}
function currentUser(req) {
  const raw = parseCookies(req.headers.cookie)[COOKIE];
  if (!raw) return null;
  const i = raw.lastIndexOf('.');
  const v = raw.slice(0, i), sig = raw.slice(i + 1);
  const good = sign(v);
  if (!sig || sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  const [id, sv, exp] = v.split('.');
  if (Number(exp) < Date.now() / 1000) return null;
  const u = store.userById(id);
  return u && String(u.sv) === sv ? u : null;
}

// limitation simple : 10 essais par 15 minutes et par adresse IP
const hits = new Map();
function limited(key, max = 10, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const h = (hits.get(key) || []).filter(t => now - t < windowMs);
  h.push(now);
  hits.set(key, h);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > windowMs) hits.delete(k);
  return h.length > max;
}

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i;
function newUser({ prenom, nom, email, password }) {
  return {
    id: crypto.randomBytes(9).toString('base64url'), sv: 1,
    prenom: String(prenom).trim().slice(0, 60), nom: String(nom).trim().slice(0, 60),
    email: String(email).toLowerCase().trim(), pass: hashPassword(password),
    favs: [], created: new Date().toISOString(),
  };
}

module.exports = { hashPassword, checkPassword, DUMMY, makeCookie, clearCookie, currentUser, limited, newUser, EMAIL_RE };
