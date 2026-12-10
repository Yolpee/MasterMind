'use strict';
// Test du parcours de compte : node test/comptes.test.js (serveur lancé sur PORT, 3100 par défaut)
const http = require('http');
const assert = require('assert');
const PORT = Number(process.env.PORT) || 3100;
const H = '127.0.0.1:' + PORT;
let cookie = '';
function req(method, path, body, extra = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? (typeof body === 'string' ? body : new URLSearchParams(body).toString()) : null;
    const headers = Object.assign({ Host: H, Origin: 'http://' + H }, extra);
    if (cookie) headers.Cookie = cookie;
    if (data) { headers['Content-Type'] = headers['Content-Type'] || 'application/x-www-form-urlencoded'; headers['Content-Length'] = Buffer.byteLength(data); }
    const r = http.request({ host: '127.0.0.1', port: PORT, method, path, headers }, res => {
      let t = ''; res.on('data', c => t += c); res.on('end', () => {
        const sc = res.headers['set-cookie']; if (sc) cookie = sc[0].split(';')[0].endsWith('=') ? '' : sc[0].split(';')[0];
        resolve({ status: res.statusCode, loc: res.headers.location, body: t });
      });
    });
    r.on('error', reject); if (data) r.write(data); r.end();
  });
}
(async () => {
  const email = 'test' + Date.now() + '@example.org';
  const slug = (await req('GET', '/exemples/liste/')).body.match(/\/exemples\/([a-z0-9-]+)\//)[1];
  let r = await req('POST', '/compte/inscription', { prenom: 'Jeanne', nom: 'Test', email, password: 'court', ok: '1' });
  assert.strictEqual(r.status, 400); assert.match(r.body, /8 caractères/);
  r = await req('POST', '/compte/inscription', { prenom: 'Jeanne', nom: 'Test', email, password: 'motdepasse-solide', ok: '1' });
  assert.strictEqual(r.status, 303); assert.ok(cookie.startsWith('yv_session='), 'cookie de session posé');
  r = await req('GET', '/api/me'); assert.strictEqual(JSON.parse(r.body).user.prenom, 'Jeanne');
  r = await req('POST', '/api/fav', JSON.stringify({ slug, on: true }), { 'Content-Type': 'application/json' });
  assert.deepStrictEqual(JSON.parse(r.body).favs, [slug]);
  r = await req('POST', '/api/fav', JSON.stringify({ slug: 'nexiste-pas', on: true }), { 'Content-Type': 'application/json' }); assert.strictEqual(r.status, 400);
  r = await req('GET', '/compte'); assert.strictEqual(r.status, 200); assert.match(r.body, /Mes favoris <span class="muted">\(1\)/);
  r = await req('GET', '/compte/demande?modele=' + slug); assert.match(r.body, /Modèle choisi/);
  r = await req('POST', '/compte/demande', { modele: slug, entreprise: 'Test SARL', metier: 'Test', ville: 'Carhaix', message: '<script>alert(1)</script>' });
  assert.strictEqual(r.loc, '/compte?ok=demande');
  r = await req('GET', '/compte?ok=demande'); assert.match(r.body, /Demande envoyée/); assert.ok(!r.body.includes('<script>alert(1)'), 'texte échappé');
  r = await req('POST', '/api/fav', JSON.stringify({ slug, on: false }), { 'Content-Type': 'application/json', Origin: 'https://pirate.example' }); assert.strictEqual(r.status, 403, 'origine étrangère refusée');
  r = await req('GET', '/admin'); assert.strictEqual(r.status, 403, 'admin réservé');
  r = await req('POST', '/compte/deconnexion'); assert.strictEqual(cookie, '');
  r = await req('GET', '/api/me'); assert.strictEqual(JSON.parse(r.body).user, null);
  r = await req('POST', '/compte/connexion', { email, password: 'mauvais-mdp' }); assert.strictEqual(r.status, 401);
  r = await req('POST', '/compte/connexion', { email: email.toUpperCase(), password: 'motdepasse-solide', next: '//pirate.example' });
  assert.strictEqual(r.loc, '/compte', 'redirection externe bloquée');
  r = await req('POST', '/compte/inscription', { prenom: 'X', nom: 'Y', email, password: 'motdepasse-solide', ok: '1' }); // connecté : redirige
  r = await req('POST', '/compte/supprimer', { password: 'faux' }); assert.strictEqual(r.status, 401);
  r = await req('POST', '/compte/supprimer', { password: 'motdepasse-solide' }); assert.strictEqual(r.status, 303);
  r = await req('POST', '/compte/connexion', { email, password: 'motdepasse-solide' }); assert.strictEqual(r.status, 401, 'compte bien supprimé');
  r = await req('POST', '/compte/inscription', 'x='.padEnd(20000, 'a')); assert.strictEqual(r.status, 413);
  console.log('Parcours de compte : tous les contrôles passent.');
})().catch(e => { console.error('ÉCHEC :', e.message); process.exit(1); });
