'use strict';
// Stockage des comptes et des demandes dans des fichiers JSON (dossier data/).
// Écriture atomique : on écrit un fichier temporaire puis on le renomme, pour ne jamais laisser un fichier à moitié écrit.
const fs = require('fs');
const path = require('path');

const DATA = process.env.YOLPEE_DATA || path.join(__dirname, '..', 'data');
fs.mkdirSync(DATA, { recursive: true });

function load(name, fallback) {
  const f = path.join(DATA, name);
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) {
    if (e.code !== 'ENOENT') {
      // fichier illisible : on le met de côté au lieu de l'écraser
      try { fs.renameSync(f, f + '.illisible-' + Date.now()); } catch (_) { /* rien */ }
      console.error('[store] ' + name + ' illisible, copie mise de côté :', e.message);
    }
    return fallback;
  }
}
function save(name, value) {
  const f = path.join(DATA, name);
  const tmp = f + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 1));
  fs.renameSync(tmp, f);
}

const db = {
  users: load('users.json', []),
  requests: load('requests.json', []),
};
let timer = null;
function persist() { // regroupe les écritures rapprochées
  if (timer) return;
  timer = setTimeout(() => { timer = null; flush(); }, 150);
}
function flush() {
  try { save('users.json', db.users); save('requests.json', db.requests); } catch (e) { console.error('[store] écriture impossible :', e.message); }
}

const store = {
  DATA,
  flush,
  userByEmail: email => db.users.find(u => u.email === String(email).toLowerCase().trim()),
  userById: id => db.users.find(u => u.id === id),
  allUsers: () => db.users,
  addUser(u) { db.users.push(u); persist(); return u; },
  updateUser(u) { persist(); return u; },
  deleteUser(id) {
    db.users = db.users.filter(u => u.id !== id);
    db.requests = db.requests.filter(r => r.userId !== id);
    persist();
  },
  addRequest(r) { db.requests.push(r); persist(); return r; },
  requestsOf: id => db.requests.filter(r => r.userId === id),
  allRequests: () => db.requests,
};

module.exports = store;
