'use strict';
// Pages Yolpee : catalogue des 1000 modèles, comptes, administration.
// Même charte que yolpee.com : /css/site.css d'origine + /css/vitrines.css pour les ajouts.
const { SITES, BY_SLUG, METIERS, CATS, STYLES, VILLES } = require('./catalog');
const { esc } = require('./demo');

// Vignette d'un modèle, dessinée en CSS (pas d'iframe : la page reste légère).
// Fonction pure : elle est aussi envoyée telle quelle au navigateur.
function thumb(o) {
  var e = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var bars = '<i class="tb w70"></i><i class="tb w50"></i>';
  var body = {
    classique: '<div class="tk-split"><div>' + bars + '<i class="tbtn"></i></div><i class="tart"></i></div><div class="tk-cards"><i></i><i></i><i></i><i></i></div>',
    telephone: '<div class="tk-dark"><i class="tb w60 c"></i><i class="tphone"></i></div><div class="tk-cards"><i></i><i></i><i></i><i></i></div>',
    editorial: '<div class="tk-ed"><i class="tb w90 big"></i><i class="tb w70 big"></i></div><i class="tart wide"></i>',
    carte: '<div class="tk-split"><div>' + bars + '<i class="tbtn"></i></div><i class="tmap"></i></div><div class="tk-cards"><i></i><i></i><i></i></div>',
    menu: '<div class="tk-split"><div>' + bars + '<i class="tbtn a"></i></div><i class="tmenu"><b></b><b></b><b></b><b></b></i></div>',
    portfolio: '<div class="tk-ed">' + bars + '</div><div class="tk-mason"><i></i><i></i><i></i><i></i><i></i><i></i></div>',
    rdv: '<div class="tk-split"><div>' + bars + '</div><i class="tcal"><b></b><b></b><b></b><b></b><b></b><b></b></i></div>',
    boutique: '<div class="tk-ed">' + bars + '</div><div class="tk-shop"><i></i><i></i><i></i><i class="cart"></i></div>'
  }[o.style] || '';
  return '<article class="vcard" data-slug="' + e(o.slug) + '"><a class="vthumb" href="' + o.href + '" style="--p:' + o.p + ';--a:' + o.a + ';--b:' + o.b + ';--d:' + o.d + '" aria-label="Voir le site ' + e(o.nom) + '">' +
    '<span class="tnav"><i class="tlogo"></i><i class="tb w30"></i><i class="tbtn sm"></i></span>' + body + '<span class="tk-rows"><i></i><i></i><i></i></span></a>' +
    '<div class="vmeta"><h3><a href="' + o.href + '">' + e(o.nom) + '</a></h3><p>' + e(o.metier) + ' · ' + e(o.ville) + '</p>' +
    '<p class="vtags"><span class="pill">' + e(o.styleNom) + '</span><span class="vnum">n°' + o.n + '</span></p></div>' +
    '<button class="vfav" type="button" aria-pressed="false" aria-label="Ajouter ' + e(o.nom) + ' aux favoris" data-fav="' + e(o.slug) + '">♡</button></article>';
}
const thumbData = (s, base) => ({ slug: s.slug, nom: s.nom, metier: s.metierNom, ville: s.ville, style: s.style, styleNom: s.styleNom, n: s.n,
  p: s.palette.pri, a: s.palette.acc, b: s.palette.bg, d: s.palette.dark, href: `${base}/exemples/${s.slug}/` });

// ---------- gabarit de page ----------
function layout(ctx, { title, desc, body, noindex, current }) {
  const m = ctx.main || '';
  const nav = [['/', 'Accueil'], ['/exemples/', 'Exemples'], ['/services', 'Services'], ['/application', 'L\'application'], ['/tarifs', 'Tarifs'], ['/blog', 'Conseils'], ['/a-propos', 'À propos'], ['/contact', 'Contact']]
    .map(([h, l]) => `<li${['/blog', '/a-propos'].includes(h) ? ' class="vopt"' : ''}><a href="${h === '/exemples/' ? ctx.base + h : m + h}"${current === h ? ' aria-current="page"' : ''}>${esc(l)}</a></li>`).join('');
  let actions;
  if (ctx.mode === 'server') {
    actions = ctx.user
      ? `<a class="nav-login" href="${ctx.base}/compte">Mon compte</a><form method="post" action="${ctx.base}/compte/deconnexion" class="inline"><button class="btn btn-sm btn-ghost" type="submit">Déconnexion</button></form>`
      : `<a class="nav-login" href="${ctx.base}/compte/connexion" rel="nofollow">Connexion</a><a class="btn btn-sm" href="${ctx.base}/compte/inscription" rel="nofollow">Créer un compte</a>`;
  } else {
    actions = `<a class="nav-login" href="${m}/app/#/connexion" rel="nofollow">Connexion</a><a class="btn btn-sm" href="${m}/app/#/inscription" rel="nofollow">Créer un compte</a>`;
  }
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc || '')}"><meta name="robots" content="${noindex ? 'noindex, nofollow' : 'index, follow'}">
<meta name="theme-color" content="#0b1324"><meta property="og:site_name" content="Yolpee"><meta property="og:title" content="${esc(title)}"><meta property="og:image" content="https://www.yolpee.com/img/og-image.png">
<link rel="icon" href="${ctx.base}/img/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${ctx.base}/img/apple-touch-icon.png">
<link rel="stylesheet" href="${ctx.base}/css/site.css"><link rel="stylesheet" href="${ctx.base}/css/vitrines.css"></head><body>
<a class="skip-link" href="#contenu">Aller au contenu</a>
<header class="site-header"><div class="container header-inner"><a class="logo" href="${m}/" aria-label="Yolpee — accueil"><img src="${ctx.base}/img/logo.svg" alt="" width="36" height="36"><span>Yolpee</span></a>
<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="menu"><span class="sr-only">Menu</span><span class="bar"></span><span class="bar"></span><span class="bar"></span></button>
<nav class="main-nav" id="menu" aria-label="Navigation principale"><ul>${nav}</ul><div class="nav-actions">${actions}</div></nav></div></header>
<main id="contenu">${body}</main>
<footer class="site-footer"><div class="container footer-grid"><div><p class="logo logo-footer"><img src="${ctx.base}/img/logo.svg" alt="" width="32" height="32"><span>Yolpee</span></p>
<p>Sites vitrines et outils numériques pour les artisans, commerçants et indépendants. Basé à Carhaix-Plouguer, en Bretagne.</p></div>
<div><p class="footer-title">Modèles</p><ul><li><a href="${ctx.base}/exemples/">Les 1000 exemples</a></li>${Object.entries(CATS).slice(0, 4).map(([k, v]) => `<li><a href="${ctx.base}/exemples/?cat=${k}">${esc(v)}</a></li>`).join('')}</ul></div>
<div><p class="footer-title">Contact</p><ul><li><a href="tel:+33769696201">07 69 69 62 01</a></li><li><a href="${m}/contact">Formulaire de contact</a></li>
<li>${ctx.mode === 'server' ? (ctx.user ? `<a href="${ctx.base}/compte">Mon compte</a>` : `<a href="${ctx.base}/compte/connexion" rel="nofollow">Connexion</a> · <a href="${ctx.base}/compte/inscription" rel="nofollow">Créer un compte</a>`) : `<a href="${m}/app/#/connexion" rel="nofollow">Connexion</a> · <a href="${m}/app/#/inscription" rel="nofollow">Créer un compte</a>`}</li></ul></div></div>
<div class="container footer-bottom"><p>© ${new Date().getFullYear()} Yolpee</p><p><a href="${m}/mentions-legales">Mentions légales</a> · <a href="${m}/cgu">Conditions d’utilisation</a> · <a href="${m}/confidentialite">Confidentialité</a></p></div></footer>
<script>(function(){var t=document.querySelector('.nav-toggle'),n=document.getElementById('menu');if(t&&n)t.addEventListener('click',function(){var o=n.classList.toggle('open');t.setAttribute('aria-expanded',o?'true':'false');});})();</script>
${ctx.scripts || ''}</body></html>`;
}

// ---------- catalogue ----------
const COMPACT = () => SITES.map(s => [s.slug, s.nom, s.metier, s.ville, s.style, s.palette.pri, s.palette.acc, s.palette.bg, s.palette.dark, s.n, s.cat]);
const METIER_MAP = () => Object.fromEntries(METIERS.map(m => [m.id, [m.n, m.c]]));

function catalogue(ctx) {
  const villes = [...new Set(SITES.map(s => s.ville))].sort((a, b) => a.localeCompare(b, 'fr'));
  const metiersByCat = Object.keys(CATS).map(c => `<optgroup label="${esc(CATS[c])}">${METIERS.filter(m => m.c === c).map(m => `<option value="${m.id}">${esc(m.n)}</option>`).join('')}</optgroup>`).join('');
  const first = METIERS.slice(0, 24).map(m => SITES.find(s => s.metier === m.id)).map(s => thumb(thumbData(s, ctx.base))).join('');
  const featured = ['creperie', 'electricien', 'boulangerie', 'coiffeur', 'gite', 'paysagiste', 'osteopathe', 'garage']
    .map(id => SITES.find(s => s.metier === id)).filter(Boolean);
  const data = `<script>window.YV={base:${JSON.stringify(ctx.base)},server:${ctx.mode === 'server'},sites:${JSON.stringify(COMPACT())},metiers:${JSON.stringify(METIER_MAP())},styles:${JSON.stringify(STYLES)}};</script>`;
  const body = `<section class="hero"><div class="container hero-grid"><div><span class="eyebrow">Atelier de sites vitrines</span>
<h1>1000 sites vitrines, <em>prêts à devenir le vôtre</em></h1>
<p class="lead">Parcourez 1000 modèles réalisés pour 54 métiers d’artisans, de commerçants et d’indépendants bretons. Ouvrez-les, testez-les sur votre téléphone, gardez vos préférés : on adapte celui qui vous plaît à votre entreprise.</p>
<form class="vsearch" action="${ctx.base}/exemples/" role="search"><label class="sr-only" for="hq">Rechercher un métier ou une ville</label><input id="hq" name="q" placeholder="Ex. : crêperie, plombier, Quimper…" autocomplete="off"><button class="btn" type="submit">Rechercher</button></form>
<ul class="hero-points"><li>8 mises en page différentes</li><li>Adapté au téléphone</li><li>Entreprises fictives, contenus réalistes</li></ul></div>
<div class="vstack" aria-hidden="true">${featured.slice(0, 3).map(s => thumb(thumbData(s, ctx.base))).join('')}</div></div></section>
<section class="vstats" aria-label="En chiffres"><div class="container"><p><b>1000</b> modèles</p><p><b>${METIERS.length}</b> métiers</p><p><b>${Object.keys(STYLES).length}</b> mises en page</p><p><b>${VILLES.length}</b> villes de Bretagne</p></div></section>
<section class="section" id="catalogue"><div class="container"><div class="section-head"><span class="eyebrow">Catalogue</span><h2>Trouvez le site de votre métier</h2><p>Filtrez par métier, par mise en page ou par ville. Chaque modèle s’ouvre comme un vrai site.</p></div>
<form class="vfilters" id="vf" action="${ctx.base}/exemples/" aria-controls="vgrid">
<div class="field"><label for="fq">Recherche</label><input id="fq" name="q" type="search" placeholder="Nom, métier, ville…"></div>
<div class="field"><label for="fcat">Secteur</label><select id="fcat" name="cat"><option value="">Tous les secteurs</option>${Object.entries(CATS).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></div>
<div class="field"><label for="fm">Métier</label><select id="fm" name="metier"><option value="">Tous les métiers</option>${metiersByCat}</select></div>
<div class="field"><label for="fs">Mise en page</label><select id="fs" name="style"><option value="">Toutes</option>${Object.entries(STYLES).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></div>
<div class="field"><label for="fv">Ville</label><select id="fv" name="ville"><option value="">Toutes les villes</option>${villes.map(v => `<option>${esc(v)}</option>`).join('')}</select></div>
<label class="checkbox vfavonly"><input type="checkbox" id="ff" name="favs" value="1"> Mes favoris</label>
<noscript><button class="btn btn-sm" type="submit">Filtrer</button></noscript></form>
<p class="vcount" id="vcount" role="status" aria-live="polite">1000 modèles</p>
<div class="vgrid" id="vgrid">${first}</div>
<nav class="vpager" id="vpager" aria-label="Pages du catalogue"></nav>
<noscript><p class="center"><a href="${ctx.base}/exemples/liste/">Voir la liste complète des 1000 modèles</a></p></noscript></div></section>
<section class="section section-soft"><div class="container"><div class="section-head"><span class="eyebrow">Comment ça marche</span><h2>Du modèle à votre site</h2></div>
<div class="steps vsteps"><div class="step"><h3>Choisissez un modèle</h3><p>Parcourez le catalogue, ouvrez les sites, mettez vos préférés en favoris.</p></div>
<div class="step"><h3>Faites votre demande</h3><p>Cliquez sur « Je veux ce site » : vous indiquez votre métier, votre ville et ce que vous voulez changer.</p></div>
<div class="step"><h3>On l’adapte</h3><p>Vos textes, vos photos, vos couleurs, votre numéro. Vous validez chaque étape.</p></div>
<div class="step"><h3>Vous êtes en ligne</h3><p>Votre site est publié à votre nom, sur votre propre adresse.</p></div></div></div></section>
<section class="section"><div class="container"><div class="section-head"><span class="eyebrow">Questions fréquentes</span><h2>Bon à savoir</h2></div><div class="faq">
${[['Les entreprises des modèles existent-elles ?', 'Non. Les noms, les avis et les numéros sont fictifs : les numéros utilisent une tranche réservée à la fiction. Les modèles servent à montrer à quoi votre site peut ressembler.'],
    ['Puis-je changer les couleurs ou la mise en page ?', 'Oui. Chaque modèle est un point de départ : couleurs, typographies, sections et textes sont adaptés à votre entreprise.'],
    ['Mon métier n’est pas dans la liste, que faire ?', 'Choisissez le modèle le plus proche de votre activité ou celui dont la mise en page vous plaît, puis précisez votre métier dans la demande.'],
    ['À quoi sert le compte ?', 'À garder vos modèles favoris d’une visite à l’autre et à suivre vos demandes. Sans compte, vos favoris restent enregistrés dans votre navigateur.'],
    ['Les modèles fonctionnent-ils sur téléphone ?', 'Oui, chacun est conçu pour le téléphone d’abord : bouton d’appel toujours visible, textes lisibles, formulaires simples.']]
    .map(([q, a]) => `<details class="faq-item"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></div></section>
<section class="section" style="padding-top:0"><div class="container"><div class="cta-band"><h2>Un modèle vous a tapé dans l’œil ?</h2><p>Ouvrez-le et cliquez sur « Je veux ce site » : on vous recontacte pour l’adapter à votre entreprise.</p>
<div class="btn-row" style="justify-content:center"><a class="btn btn-light" href="#catalogue">Parcourir les modèles</a><a class="btn btn-ghost" style="color:#fff;border-color:rgba(255,255,255,.5)" href="tel:+33769696201">07 69 69 62 01</a></div></div></div></section>`;
  return layout(Object.assign({}, ctx, { scripts: data + `<script>${CATALOGUE_JS(ctx)}</script>` }), {
    title: 'Exemples de sites vitrines : 1000 modèles pour artisans et commerçants — Yolpee',
    desc: '1000 modèles de sites vitrines pour 54 métiers : artisans du bâtiment, commerces, restaurants, beauté, santé, tourisme. Testez-les et choisissez le vôtre.',
    body, current: '/exemples/',
  });
}

const CATALOGUE_JS = () => `(function(){
var thumb=${thumb.toString()};
var Y=window.YV,PER=24,page=1,favs=[],server=false,KEY='yolpee-favs';
var f=document.getElementById('vf'),grid=document.getElementById('vgrid'),count=document.getElementById('vcount'),pager=document.getElementById('vpager');
function norm(s){return String(s).normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();}
var seen={};var rows=Y.sites.map(function(r){seen[r[2]]=(seen[r[2]]||0)+1;var rank=seen[r[2]]*1000+r[9];var m=Y.metiers[r[2]];return{slug:r[0],nom:r[1],metierId:r[2],metier:m[0],cat:m[1],ville:r[3],style:r[4],styleNom:Y.styles[r[4]],p:r[5],a:r[6],b:r[7],d:r[8],n:r[9],href:Y.base+'/exemples/'+r[0]+'/',k:norm(r[1]+' '+m[0]+' '+r[3]+' '+Y.styles[r[4]]),rank:rank};});
rows.sort(function(a,b){return a.rank-b.rank;}); // sans filtre : un modèle de chaque métier à la suite
function ls(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
function read(){var p=new URLSearchParams(location.search);['q','cat','metier','style','ville'].forEach(function(k){if(f.elements[k])f.elements[k].value=p.get(k)||'';});f.elements.favs.checked=p.get('favs')==='1';page=Math.max(1,parseInt(p.get('page')||'1',10)||1);}
function write(){var p=new URLSearchParams();['q','cat','metier','style','ville'].forEach(function(k){var v=f.elements[k].value;if(v)p.set(k,v);});if(f.elements.favs.checked)p.set('favs','1');if(page>1)p.set('page',page);var q=p.toString();history.replaceState(null,'',location.pathname+(q?'?'+q:'')+location.hash);}
function draw(scroll){var q=norm(f.elements.q.value.trim()),cat=f.elements.cat.value,me=f.elements.metier.value,st=f.elements.style.value,vi=f.elements.ville.value,fo=f.elements.favs.checked;
var words=q?q.split(/\\s+/):[];
var list=rows.filter(function(r){return(!cat||r.cat===cat)&&(!me||r.metierId===me)&&(!st||r.style===st)&&(!vi||r.ville===vi)&&(!fo||favs.indexOf(r.slug)>=0)&&words.every(function(w){return r.k.indexOf(w)>=0;});});
var pages=Math.max(1,Math.ceil(list.length/PER));if(page>pages)page=pages;
count.textContent=list.length===0?'Aucun modèle ne correspond. Essayez d’élargir la recherche.':(list.length+' modèle'+(list.length>1?'s':'')+(pages>1?' · page '+page+' sur '+pages:''));
grid.innerHTML=list.slice((page-1)*PER,page*PER).map(thumb).join('');marks();
var h='';if(pages>1){var b=function(n,l,cur){return '<button type="button" data-p="'+n+'"'+(cur?' aria-current="page"':'')+'>'+l+'</button>';};
if(page>1)h+=b(page-1,'← Précédent');var s=Math.max(1,page-2),e=Math.min(pages,s+4);s=Math.max(1,e-4);if(s>1)h+=b(1,'1')+(s>2?'<span>…</span>':'');for(var i=s;i<=e;i++)h+=b(i,i,i===page);if(e<pages)h+=(e<pages-1?'<span>…</span>':'')+b(pages,pages);if(page<pages)h+=b(page+1,'Suivant →');}
pager.innerHTML=h;write();if(scroll)document.getElementById('catalogue').scrollIntoView({behavior:'smooth'});}
function marks(){[].forEach.call(document.querySelectorAll('[data-fav]'),function(b){var on=favs.indexOf(b.dataset.fav)>=0;b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'♥':'♡';});}
document.addEventListener('click',function(e){var b=e.target.closest('[data-fav]');if(b){var s=b.dataset.fav,on=favs.indexOf(s)<0;favs=favs.filter(function(x){return x!==s});if(on)favs.push(s);marks();
if(server)fetch(Y.base+'/api/fav',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:s,on:on})});else try{localStorage.setItem(KEY,JSON.stringify(favs))}catch(x){}
if(f.elements.favs.checked)draw();return;}
var p=e.target.closest('[data-p]');if(p){page=+p.dataset.p;draw(true);}});
f.addEventListener('input',function(){page=1;draw();});f.addEventListener('change',function(){page=1;draw();});f.addEventListener('submit',function(e){e.preventDefault();draw(true);});
var hs=document.querySelector('.vsearch');if(hs)hs.addEventListener('submit',function(e){e.preventDefault();f.elements.q.value=hs.elements.q.value;page=1;draw(true);});
read();favs=ls();draw();
if(Y.server)fetch(Y.base+'/api/me',{credentials:'same-origin'}).then(function(r){return r.ok?r.json():null}).then(function(me){if(me&&me.user&&me.user.favs){server=true;
var local=ls().filter(function(s){return me.user.favs.indexOf(s)<0});favs=me.user.favs.slice();
local.forEach(function(s){favs.push(s);fetch(Y.base+'/api/fav',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:s,on:true})});});
try{localStorage.removeItem(KEY)}catch(x){}draw();}}).catch(function(){});
})();`;

// liste complète (sans JavaScript, pour les moteurs de recherche)
function liste(ctx) {
  const body = `<section class="page-hero"><div class="container"><h1>Les 1000 modèles</h1><p>Tous les modèles de sites vitrines, classés par métier.</p></div></section>
<section class="section"><div class="container vlist">${METIERS.map(m => `<div><h2 class="h3">${esc(m.n)}</h2><ul>${SITES.filter(s => s.metier === m.id).map(s => `<li><a href="${ctx.base}/exemples/${s.slug}/">${esc(s.nom)}</a> <span class="muted">· ${esc(s.ville)}</span></li>`).join('')}</ul></div>`).join('')}</div></section>`;
  return layout(ctx, { title: 'Liste des 1000 modèles de sites vitrines — Yolpee', desc: 'Liste complète des modèles de sites vitrines Yolpee, par métier.', body, current: '/exemples/' });
}

// ---------- comptes ----------
const alert = (msg, ok) => msg ? `<p class="alert ${ok ? 'alert-ok' : 'alert-err'}" role="${ok ? 'status' : 'alert'}">${esc(msg)}</p>` : '';
const shell = (title, intro, inner) => `<section class="page-hero"><div class="container"><h1>${esc(title)}</h1>${intro ? `<p>${esc(intro)}</p>` : ''}</div></section><section class="section"><div class="container">${inner}</div></section>`;

function signup(ctx, v = {}, err) {
  const inner = `<div class="vauth card">${alert(err)}<form class="form" method="post" action="${ctx.base}/compte/inscription" novalidate>
<div class="form-row"><div class="field"><label for="prenom">Prénom</label><input id="prenom" name="prenom" autocomplete="given-name" required maxlength="60" value="${esc(v.prenom)}"></div>
<div class="field"><label for="nom">Nom</label><input id="nom" name="nom" autocomplete="family-name" required maxlength="60" value="${esc(v.nom)}"></div></div>
<div class="field"><label for="email">Adresse email</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="254" value="${esc(v.email)}"></div>
<div class="field"><label for="password">Mot de passe <span class="hint">(8 caractères minimum)</span></label><input id="password" name="password" type="password" autocomplete="new-password" required minlength="8" maxlength="200"></div>
<label class="checkbox"><input type="checkbox" name="ok" value="1" required${v.ok ? ' checked' : ''}><span>J’accepte les <a href="${ctx.main || ''}/cgu">conditions d’utilisation</a> et j’ai lu la <a href="${ctx.main || ''}/confidentialite">politique de confidentialité</a>.</span></label>
<input type="hidden" name="next" value="${esc(v.next || '')}"><div class="hp" aria-hidden="true"><label>Ne pas remplir<input name="site" tabindex="-1" autocomplete="off"></label></div>
<button class="btn" type="submit">Créer mon compte</button><p class="muted">Déjà inscrit ? <a href="${ctx.base}/compte/connexion${v.next ? '?next=' + encodeURIComponent(v.next) : ''}">Se connecter</a></p></form></div>`;
  return layout(ctx, { title: 'Créer un compte — Yolpee', body: shell('Créer un compte', 'Gardez vos modèles préférés et suivez vos demandes de site.', inner), noindex: true });
}
function login(ctx, v = {}, err) {
  const inner = `<div class="vauth card">${alert(err)}<form class="form" method="post" action="${ctx.base}/compte/connexion" novalidate>
<div class="field"><label for="email">Adresse email</label><input id="email" name="email" type="email" autocomplete="email" required value="${esc(v.email)}"></div>
<div class="field"><label for="password">Mot de passe</label><input id="password" name="password" type="password" autocomplete="current-password" required></div>
<input type="hidden" name="next" value="${esc(v.next || '')}"><button class="btn" type="submit">Se connecter</button>
<p class="muted">Pas encore de compte ? <a href="${ctx.base}/compte/inscription${v.next ? '?next=' + encodeURIComponent(v.next) : ''}">Créer un compte</a></p></form></div>`;
  return layout(ctx, { title: 'Connexion — Yolpee', body: shell('Connexion', '', inner), noindex: true });
}
function account(ctx, msg) {
  const u = ctx.user;
  const favs = u.favs.map(s => BY_SLUG.get(s)).filter(Boolean);
  const reqs = ctx.requests;
  const inner = `${alert(msg, true)}<div class="vacc"><div><h2>Mes favoris <span class="muted">(${favs.length})</span></h2>
${favs.length ? `<div class="vgrid">${favs.map(s => thumb(thumbData(s, ctx.base))).join('')}</div>` : `<p class="muted">Aucun favori pour l’instant. Touchez le cœur ♡ d’un modèle pour le retrouver ici.</p><a class="btn" href="${ctx.base}/exemples/">Parcourir les modèles</a>`}
<h2 style="margin-top:48px">Mes demandes</h2>${reqs.length ? `<ul class="vreqs">${reqs.slice().reverse().map(r => { const s = BY_SLUG.get(r.modele); return `<li class="card"><b>${s ? `<a href="${ctx.base}/exemples/${s.slug}/">${esc(s.nom)}</a>` : 'Sans modèle précis'}</b> <span class="pill">${esc(r.statut)}</span><p class="muted">${new Date(r.date).toLocaleDateString('fr-FR')} · ${esc(r.entreprise)} · ${esc(r.ville)}</p><p>${esc(r.message)}</p></li>`; }).join('')}</ul>` : '<p class="muted">Aucune demande envoyée.</p>'}</div>
<aside class="card vprofile"><h2 class="h3">Mon profil</h2><p><b>${esc(u.prenom)} ${esc(u.nom)}</b><br><span class="muted">${esc(u.email)}</span><br><span class="muted">Inscrit le ${new Date(u.created).toLocaleDateString('fr-FR')}</span></p>
<form method="post" action="${ctx.base}/compte/deconnexion"><button class="btn btn-ghost btn-sm" type="submit">Se déconnecter</button></form>
<details class="vdanger"><summary>Supprimer mon compte</summary><form class="form" method="post" action="${ctx.base}/compte/supprimer"><p class="muted">Votre compte, vos favoris et vos demandes seront effacés définitivement.</p>
<div class="field"><label for="dpw">Mot de passe</label><input id="dpw" name="password" type="password" autocomplete="current-password" required></div><button class="btn vbtn-danger" type="submit">Supprimer définitivement</button></form></details></aside></div>`;
  return layout(Object.assign({}, ctx, { scripts: `<script>window.YV={base:${JSON.stringify(ctx.base)}};document.addEventListener('click',function(e){var b=e.target.closest('[data-fav]');if(!b)return;var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);b.textContent=on?'♥':'♡';fetch(YV.base+'/api/fav',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:b.dataset.fav,on:on})});});[].forEach.call(document.querySelectorAll('[data-fav]'),function(b){b.setAttribute('aria-pressed','true');b.textContent='♥';});</script>` }),
    { title: 'Mon compte — Yolpee', body: shell(`Bonjour ${u.prenom}`, 'Vos modèles préférés et vos demandes de site.', inner), noindex: true });
}
function demande(ctx, v = {}, err) {
  const s = BY_SLUG.get(v.modele);
  const inner = `<div class="vacc"><div class="card">${alert(err)}<form class="form" method="post" action="${ctx.base}/compte/demande">
<input type="hidden" name="modele" value="${esc(s ? s.slug : '')}">
<div class="form-row"><div class="field"><label for="entreprise">Nom de votre entreprise</label><input id="entreprise" name="entreprise" required maxlength="120" value="${esc(v.entreprise)}"></div>
<div class="field"><label for="metier">Votre métier</label><input id="metier" name="metier" required maxlength="120" value="${esc(v.metier || (s ? s.metierNom : ''))}"></div></div>
<div class="form-row"><div class="field"><label for="ville">Ville</label><input id="ville" name="ville" required maxlength="120" value="${esc(v.ville)}"></div>
<div class="field"><label for="tel">Téléphone <span class="hint">(facultatif)</span></label><input id="tel" name="tel" type="tel" maxlength="30" autocomplete="tel" value="${esc(v.tel)}"></div></div>
<div class="field"><label for="message">Ce que vous voulez changer ou ajouter</label><textarea id="message" name="message" maxlength="3000" required>${esc(v.message)}</textarea></div>
<button class="btn" type="submit">Envoyer ma demande</button></form></div>
<aside>${s ? `<p class="eyebrow">Modèle choisi</p><div class="vgrid one">${thumb(thumbData(s, ctx.base))}</div>` : `<p class="muted">Aucun modèle choisi : <a href="${ctx.base}/exemples/">parcourir le catalogue</a>.</p>`}</aside></div>`;
  return layout(ctx, { title: 'Je veux ce site — Yolpee', body: shell('Je veux ce site', 'Dites-nous qui vous êtes : on vous recontacte pour adapter le modèle à votre entreprise.', inner), noindex: true });
}
function admin(ctx, users, reqs) {
  const name = id => { const u = users.find(x => x.id === id); return u ? `${u.prenom} ${u.nom} <${u.email}>` : '(compte supprimé)'; };
  const inner = `<h2>Demandes (${reqs.length})</h2><div class="vtable"><table><thead><tr><th>Date</th><th>Client</th><th>Modèle</th><th>Entreprise</th><th>Ville</th><th>Téléphone</th><th>Message</th></tr></thead><tbody>
${reqs.slice().reverse().map(r => `<tr><td>${new Date(r.date).toLocaleString('fr-FR')}</td><td>${esc(name(r.userId))}</td><td>${r.modele ? `<a href="${ctx.base}/exemples/${esc(r.modele)}/">${esc(r.modele)}</a>` : '—'}</td><td>${esc(r.entreprise)} (${esc(r.metier)})</td><td>${esc(r.ville)}</td><td>${esc(r.tel)}</td><td>${esc(r.message)}</td></tr>`).join('') || '<tr><td colspan="7">Aucune demande.</td></tr>'}</tbody></table></div>
<h2 style="margin-top:40px">Comptes (${users.length})</h2><div class="vtable"><table><thead><tr><th>Inscription</th><th>Nom</th><th>Email</th><th>Favoris</th></tr></thead><tbody>
${users.slice().reverse().map(u => `<tr><td>${new Date(u.created).toLocaleDateString('fr-FR')}</td><td>${esc(u.prenom)} ${esc(u.nom)}</td><td>${esc(u.email)}</td><td>${u.favs.length}</td></tr>`).join('') || '<tr><td colspan="4">Aucun compte.</td></tr>'}</tbody></table></div>`;
  return layout(ctx, { title: 'Administration — Yolpee', body: shell('Administration', 'Comptes et demandes reçues depuis le catalogue.', inner), noindex: true });
}
function notFound(ctx) {
  return layout(ctx, { title: 'Page introuvable — Yolpee', body: shell('Page introuvable', 'Cette page n’existe pas ou a été déplacée.', `<a class="btn" href="${ctx.base}/exemples/">Voir les 1000 modèles</a>`), noindex: true });
}

function sitemap(origin, base) {
  const urls = [`${origin}${base}/exemples/`, `${origin}${base}/exemples/liste/`];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${esc(u)}</loc></url>`).join('')}</urlset>\n`;
}

module.exports = { layout, catalogue, liste, signup, login, account, demande, admin, notFound, sitemap, thumb, thumbData };
