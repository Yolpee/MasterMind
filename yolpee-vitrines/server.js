'use strict';
// Yolpee — atelier de sites vitrines : 1000 modèles + comptes.
// Aucune dépendance : il suffit de Node.js 18 ou plus. Lancement : node server.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const { SITES, BY_SLUG } = require('./lib/catalog');
const { renderDemo } = require('./lib/demo');
const pages = require('./lib/pages');
const store = require('./lib/store');
const auth = require('./lib/auth');

const PORT = Number(process.env.PORT) || 3100;
const HOST = process.env.HOST || '127.0.0.1';
const BASE = (process.env.YOLPEE_BASE || '').replace(/\/$/, ''); // ex. « /vitrines » si servi dans un sous-dossier
const MAIN = (process.env.YOLPEE_MAIN || '').replace(/\/$/, ''); // adresse du site principal, ex. https://www.yolpee.com
const ADMINS = String(process.env.YOLPEE_ADMIN || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
const PUBLIC = path.join(__dirname, 'public');
const TYPES = { '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.js': 'text/javascript; charset=utf-8', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };

// ---------- petit cache des pages générées (les 1000 démos ne sont pas toutes gardées en mémoire) ----------
class LRU {
  constructor(max) { this.max = max; this.m = new Map(); }
  get(k) { const v = this.m.get(k); if (v) { this.m.delete(k); this.m.set(k, v); } return v; }
  set(k, v) { this.m.set(k, v); if (this.m.size > this.max) this.m.delete(this.m.keys().next().value); }
}
const cache = new LRU(300);
function cached(key, make) {
  let e = cache.get(key);
  if (!e) {
    const raw = Buffer.from(make());
    e = { raw, gz: zlib.gzipSync(raw, { level: 6 }), etag: '"' + crypto.createHash('sha1').update(raw).digest('base64url').slice(0, 16) + '"' };
    cache.set(key, e);
  }
  return e;
}

// ---------- réponses ----------
function headers(res, extra) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self'; form-action 'self'; frame-ancestors 'self'; base-uri 'self'");
  if (extra) for (const k in extra) res.setHeader(k, extra[k]);
}
function send(req, res, status, body, type = 'text/html; charset=utf-8', extra = {}) {
  headers(res, Object.assign({ 'Content-Type': type, 'Cache-Control': 'no-store' }, extra));
  res.statusCode = status;
  res.end(req.method === 'HEAD' ? undefined : body);
}
function sendCached(req, res, entry, type = 'text/html; charset=utf-8', cacheCtl = 'public, max-age=300') {
  headers(res, { 'Content-Type': type, 'Cache-Control': cacheCtl, ETag: entry.etag, Vary: 'Accept-Encoding, Cookie' });
  if (req.headers['if-none-match'] === entry.etag) { res.statusCode = 304; return res.end(); }
  const gz = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
  if (gz) res.setHeader('Content-Encoding', 'gzip');
  res.statusCode = 200;
  res.end(req.method === 'HEAD' ? undefined : gz ? entry.gz : entry.raw);
}
const redirect = (res, to, code = 303, extra = {}) => { headers(res, Object.assign({ Location: to, 'Cache-Control': 'no-store' }, extra)); res.statusCode = code; res.end(); };
const json = (req, res, status, obj) => send(req, res, status, JSON.stringify(obj), 'application/json; charset=utf-8');

function serveStatic(req, res, rel) {
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC + path.sep)) return false;
  let st;
  try { st = fs.statSync(file); } catch (_) { return false; }
  if (!st.isFile()) return false;
  const type = TYPES[path.extname(file)];
  if (!type) return false;
  const etag = '"' + st.size.toString(36) + '-' + st.mtimeMs.toString(36) + '"';
  headers(res, { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400', ETag: etag });
  if (req.headers['if-none-match'] === etag) { res.statusCode = 304; res.end(); return true; }
  res.statusCode = 200;
  if (req.method === 'HEAD') { res.end(); return true; }
  fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
  return true;
}

// ---------- lecture des formulaires (16 Ko maximum) ----------
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    let over = false;
    req.on('data', c => {
      if (over) return; // on laisse filer le reste sans le garder
      size += c.length;
      if (size > 16384) { over = true; reject(Object.assign(new Error('trop gros'), { status: 413 })); } else chunks.push(c);
    });
    req.on('end', () => {
      if (over) return;
      const raw = Buffer.concat(chunks).toString('utf8');
      if (/application\/json/.test(req.headers['content-type'] || '')) { try { resolve(JSON.parse(raw || '{}') || {}); } catch (_) { resolve({}); } }
      else resolve(Object.fromEntries(new URLSearchParams(raw)));
    });
    req.on('error', reject);
  });
}
const isHttps = req => req.headers['x-forwarded-proto'] === 'https' || !!req.socket.encrypted;
const clientIp = req => String(req.headers['cf-connecting-ip'] || req.socket.remoteAddress || '?');
function sameOrigin(req) {
  const src = req.headers.origin || req.headers.referer;
  if (!src) return true; // pas un navigateur : le cookie SameSite=Lax protège déjà
  try { const h = new URL(src).host; return h === req.headers.host || h === req.headers['x-forwarded-host']; } catch (_) { return false; }
}
const safeNext = n => (typeof n === 'string' && /^\/(?!\/)[^\s\\]*$/.test(n) && n.length < 300) ? n : BASE + '/compte';
const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);

// ---------- routes ----------
async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  let p = url.pathname;
  if (BASE) { if (!p.startsWith(BASE + '/') && p !== BASE) return send(req, res, 404, 'Introuvable', 'text/plain'); p = p.slice(BASE.length) || '/'; }
  const user = auth.currentUser(req);
  const ctx = { mode: 'server', base: BASE, main: MAIN, user };
  const GET = req.method === 'GET' || req.method === 'HEAD';
  const POST = req.method === 'POST';
  if (POST && !sameOrigin(req)) return send(req, res, 403, 'Requête refusée.', 'text/plain; charset=utf-8');

  if (GET && p === '/') return redirect(res, BASE + '/exemples/', 302);
  if (GET && p === '/healthz') return json(req, res, 200, { ok: true, sites: SITES.length });
  if (GET && p === '/robots.txt') return send(req, res, 200, `User-agent: *\nDisallow: ${BASE}/compte\nDisallow: ${BASE}/admin\nDisallow: ${BASE}/api/\nSitemap: ${isHttps(req) ? 'https' : 'http'}://${req.headers.host}${BASE}/sitemap.xml\n`, 'text/plain; charset=utf-8', { 'Cache-Control': 'public, max-age=3600' });
  if (GET && p === '/sitemap.xml') return send(req, res, 200, pages.sitemap(`${isHttps(req) ? 'https' : 'http'}://${req.headers.host}`, BASE), 'application/xml; charset=utf-8', { 'Cache-Control': 'public, max-age=3600' });

  if (GET && p === '/exemples') return redirect(res, BASE + '/exemples/' + url.search, 301);
  if (GET && p === '/exemples/') return sendCached(req, res, cached('cat:' + (user ? 1 : 0), () => pages.catalogue(ctx)), undefined, user ? 'private, no-cache' : 'public, max-age=300');
  if (GET && p === '/exemples/liste/') return sendCached(req, res, cached('liste:' + (user ? 1 : 0), () => pages.liste(ctx)), undefined, user ? 'private, no-cache' : 'public, max-age=300');
  const m = p.match(/^\/(?:exemples|demo)\/([a-z0-9-]{1,120})\/?$/);
  if (GET && m) {
    const s = BY_SLUG.get(m[1]);
    if (!s) return send(req, res, 404, pages.notFound(ctx));
    const canonical = '/exemples/' + s.slug + '/';
    if (p !== canonical) return redirect(res, BASE + canonical, 301);
    return sendCached(req, res, cached('d:' + s.slug, () => renderDemo(s, { base: BASE })), undefined, 'public, max-age=600');
  }
  if (GET && (p.startsWith('/css/') || p.startsWith('/img/')) && serveStatic(req, res, p)) return;

  // --- API utilisée par les pages (favoris) ---
  if (GET && p === '/api/me') return json(req, res, 200, { user: user ? { prenom: user.prenom, favs: user.favs } : null });
  if (POST && p === '/api/fav') {
    if (!user) return json(req, res, 401, { error: 'connexion requise' });
    const b = await readBody(req);
    if (!BY_SLUG.has(b.slug)) return json(req, res, 400, { error: 'modèle inconnu' });
    user.favs = user.favs.filter(x => x !== b.slug);
    if (b.on) user.favs.push(b.slug);
    store.updateUser(user);
    return json(req, res, 200, { favs: user.favs });
  }

  // --- comptes ---
  if (p === '/compte/inscription') {
    if (GET) return user ? redirect(res, BASE + '/compte') : send(req, res, 200, pages.signup(ctx, { next: url.searchParams.get('next') || '' }));
    if (POST) {
      const b = await readBody(req);
      const v = { prenom: str(b.prenom, 60), nom: str(b.nom, 60), email: str(b.email, 254).toLowerCase(), ok: b.ok === '1', next: str(b.next, 300) };
      if (b.site) return redirect(res, BASE + '/exemples/'); // piège à robots
      if (auth.limited('signup:' + clientIp(req), 8, 60 * 60 * 1000)) return send(req, res, 429, pages.signup(ctx, v, 'Trop de tentatives. Réessayez dans une heure.'));
      let err = '';
      if (!v.prenom || !v.nom) err = 'Indiquez votre prénom et votre nom.';
      else if (!auth.EMAIL_RE.test(v.email)) err = 'Cette adresse email ne semble pas valide.';
      else if (String(b.password || '').length < 8) err = 'Le mot de passe doit faire au moins 8 caractères.';
      else if (String(b.password).length > 200) err = 'Le mot de passe est trop long.';
      else if (!v.ok) err = 'Merci d’accepter les conditions d’utilisation.';
      else if (store.userByEmail(v.email)) err = 'Un compte existe déjà avec cette adresse. Connectez-vous.';
      if (err) return send(req, res, 400, pages.signup(ctx, v, err));
      const u = store.addUser(auth.newUser({ prenom: v.prenom, nom: v.nom, email: v.email, password: String(b.password) }));
      return redirect(res, safeNext(v.next), 303, { 'Set-Cookie': auth.makeCookie(u, isHttps(req)) });
    }
  }
  if (p === '/compte/connexion') {
    if (GET) return user ? redirect(res, BASE + '/compte') : send(req, res, 200, pages.login(ctx, { next: url.searchParams.get('next') || '' }));
    if (POST) {
      const b = await readBody(req);
      const v = { email: str(b.email, 254).toLowerCase(), next: str(b.next, 300) };
      if (auth.limited('login:' + clientIp(req))) return send(req, res, 429, pages.login(ctx, v, 'Trop de tentatives. Réessayez dans 15 minutes.'));
      const u = store.userByEmail(v.email);
      const good = auth.checkPassword(String(b.password || ''), u ? u.pass : auth.DUMMY);
      if (!u || !good) return send(req, res, 401, pages.login(ctx, v, 'Email ou mot de passe incorrect.'));
      return redirect(res, safeNext(v.next), 303, { 'Set-Cookie': auth.makeCookie(u, isHttps(req)) });
    }
  }
  if (POST && p === '/compte/deconnexion') return redirect(res, BASE + '/exemples/', 303, { 'Set-Cookie': auth.clearCookie(isHttps(req)) });
  if (p === '/compte' || p.startsWith('/compte/')) {
    if (!user) return redirect(res, BASE + '/compte/connexion?next=' + encodeURIComponent(BASE + p + url.search), 303);
    if (GET && p === '/compte') return send(req, res, 200, pages.account(Object.assign(ctx, { requests: store.requestsOf(user.id) }), url.searchParams.get('ok') === 'demande' ? 'Demande envoyée : nous vous recontactons rapidement.' : ''));
    if (p === '/compte/demande') {
      if (GET) return send(req, res, 200, pages.demande(ctx, { modele: url.searchParams.get('modele') || '' }));
      if (POST) {
        const b = await readBody(req);
        const v = { modele: BY_SLUG.has(b.modele) ? b.modele : '', entreprise: str(b.entreprise, 120), metier: str(b.metier, 120), ville: str(b.ville, 120), tel: str(b.tel, 30), message: str(b.message, 3000) };
        if (auth.limited('demande:' + user.id, 20, 24 * 3600 * 1000)) return send(req, res, 429, pages.demande(ctx, v, 'Vous avez envoyé beaucoup de demandes aujourd’hui. Réessayez demain.'));
        if (!v.entreprise || !v.metier || !v.ville || !v.message) return send(req, res, 400, pages.demande(ctx, v, 'Merci de remplir tous les champs obligatoires.'));
        store.addRequest(Object.assign({ id: crypto.randomBytes(6).toString('hex'), userId: user.id, date: new Date().toISOString(), statut: 'Reçue' }, v));
        return redirect(res, BASE + '/compte?ok=demande');
      }
    }
    if (POST && p === '/compte/supprimer') {
      const b = await readBody(req);
      if (!auth.checkPassword(String(b.password || ''), user.pass)) {
        const page = pages.account(Object.assign(ctx, { requests: store.requestsOf(user.id) }), '')
          .replace('<div class="vacc">', '<p class="alert alert-err" role="alert">Mot de passe incorrect : le compte n’a pas été supprimé.</p><div class="vacc">');
        return send(req, res, 401, page);
      }
      store.deleteUser(user.id);
      return redirect(res, BASE + '/exemples/', 303, { 'Set-Cookie': auth.clearCookie(isHttps(req)) });
    }
  }
  if (GET && p === '/admin') {
    if (!user) return redirect(res, BASE + '/compte/connexion?next=' + encodeURIComponent(BASE + '/admin'), 303);
    if (!ADMINS.includes(user.email)) return send(req, res, 403, pages.notFound(ctx));
    return send(req, res, 200, pages.admin(ctx, store.allUsers(), store.allRequests()));
  }
  return send(req, res, 404, pages.notFound(ctx));
}

const server = http.createServer((req, res) => {
  handle(req, res).catch(err => {
    if (err && err.status === 413) { if (!res.headersSent) send(req, res, 413, 'Envoi trop volumineux.', 'text/plain; charset=utf-8', { Connection: 'close' }); return; }
    console.error('[erreur]', req.method, req.url, (err && err.stack) || err);
    if (!res.headersSent) send(req, res, 500, 'Une erreur est survenue. Réessayez dans un instant.', 'text/plain; charset=utf-8');
    else res.destroy();
  });
});
server.requestTimeout = 30000;
server.headersTimeout = 20000;
server.keepAliveTimeout = 5000;
// le serveur ne doit jamais s'arrêter sur une erreur imprévue
process.on('uncaughtException', e => console.error('[erreur imprévue]', e));
process.on('unhandledRejection', e => console.error('[promesse rejetée]', e));
function stop() { store.flush(); server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 2000).unref(); }
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

if (require.main === module) {
  server.listen(PORT, HOST, () => console.log(`Yolpee vitrines : ${SITES.length} modèles sur http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}${BASE}/exemples/`));
}
module.exports = { server, handle };
