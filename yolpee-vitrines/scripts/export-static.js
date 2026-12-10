'use strict';
// Génère une version statique (fichiers HTML) des 1000 modèles, à déposer dans le dossier public du site existant.
// Usage : node scripts/export-static.js [dossier de sortie]   (par défaut : static/)
// Variable : YOLPEE_WANT_URL (page « Je veux ce site », défaut /contact?modele=)
const fs = require('fs');
const path = require('path');
const { SITES } = require('../lib/catalog');
const { renderDemo } = require('../lib/demo');
const pages = require('../lib/pages');

const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'static'));
const WANT = process.env.YOLPEE_WANT_URL || '/contact?modele=';
const ctx = { mode: 'static', base: '', main: '', user: null };

function write(rel, content) {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
}

const t = Date.now();
write('exemples/index.html', pages.catalogue(ctx));
write('exemples/liste/index.html', pages.liste(ctx));
for (const s of SITES) write(`exemples/${s.slug}/index.html`, renderDemo(s, { base: '', api: false, want: x => WANT + encodeURIComponent(x.slug) }));
fs.mkdirSync(path.join(OUT, 'css'), { recursive: true });
fs.copyFileSync(path.join(__dirname, '..', 'public', 'css', 'vitrines.css'), path.join(OUT, 'css', 'vitrines.css'));
// copie de secours du logo et de la feuille d'origine, utilisée seulement si le site ne les a pas déjà
fs.mkdirSync(path.join(OUT, '_si-absent', 'css'), { recursive: true });
fs.mkdirSync(path.join(OUT, '_si-absent', 'img'), { recursive: true });
fs.copyFileSync(path.join(__dirname, '..', 'public', 'css', 'site.css'), path.join(OUT, '_si-absent', 'css', 'site.css'));
for (const f of ['logo.svg', 'favicon.svg', 'apple-touch-icon.png']) fs.copyFileSync(path.join(__dirname, '..', 'public', 'img', f), path.join(OUT, '_si-absent', 'img', f));
console.log(`${SITES.length} modèles + catalogue écrits dans ${OUT} en ${Date.now() - t} ms`);
