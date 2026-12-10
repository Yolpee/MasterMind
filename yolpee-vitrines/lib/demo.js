'use strict';
// Rendu d'un site de démonstration à partir de sa fiche du catalogue.
// 8 gabarits (style) × 12 palettes × 8 typographies, contenus propres à chaque métier.
const { rng } = require('./catalog');

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const telHref = t => 'tel:+33' + t.replace(/\s/g, '').slice(1);

const ICONS = {
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8 6.2 21l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  leaf: '<path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/><path d="M5 19 13 11"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  plate: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.5 20 18M8.5 16.5 20 6"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  house: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  euro: '<path d="M17 6a7 7 0 1 0 0 12M4 10h9M4 14h9"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
};
const ico = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ICONS.spark}</svg>`;
const CAT_ICON = { batiment: 'tool', exterieur: 'leaf', bouche: 'bag', resto: 'plate', beaute: 'scissors', sante: 'heart', services: 'spark', loisirs: 'house' };
const SERVICE_ICONS = { batiment: ['tool', 'house', 'shield', 'spark'], exterieur: ['leaf', 'house', 'tool', 'shield'], bouche: ['bag', 'star', 'heart', 'cal'],
  resto: ['plate', 'clock', 'star', 'house'], beaute: ['scissors', 'heart', 'star', 'spark'], sante: ['heart', 'shield', 'spark', 'house'],
  services: ['spark', 'shield', 'clock', 'star'], loisirs: ['house', 'leaf', 'star', 'cal'] };

const HORAIRES = {
  resto: [['Mardi au samedi', '12 h – 14 h, 19 h – 22 h'], ['Dimanche', '12 h – 14 h 30'], ['Lundi', 'Fermé']],
  bouche: [['Mardi au samedi', '7 h 30 – 13 h, 15 h 30 – 19 h'], ['Dimanche', '7 h 30 – 12 h 30'], ['Lundi', 'Fermé']],
  beaute: [['Mardi au vendredi', '9 h – 19 h'], ['Samedi', '9 h – 17 h'], ['Dimanche et lundi', 'Fermé']],
  sante: [['Lundi au vendredi', '8 h 30 – 19 h 30'], ['Samedi', '9 h – 12 h'], ['Dimanche', 'Fermé']],
  loisirs: [['Accueil', '9 h – 12 h, 16 h – 19 h'], ['Arrivées', 'À partir de 16 h'], ['Départs', 'Avant 11 h']],
  def: [['Lundi au vendredi', '8 h – 18 h 30'], ['Samedi', '9 h – 12 h'], ['Urgences', 'Sur appel']],
};
const ACTION = {
  call: { label: 'Appeler', icon: 'phone', form: 'Être rappelé' },
  devis: { label: 'Demander un devis', icon: 'euro', form: 'Votre demande de devis' },
  rdv: { label: 'Prendre rendez-vous', icon: 'cal', form: 'Demande de rendez-vous' },
  resa: { label: 'Réserver', icon: 'cal', form: 'Demande de réservation' },
  commande: { label: 'Commander', icon: 'bag', form: 'Votre commande à retirer' },
};
const AVIS = {
  call: ['Venu dans l’heure pour une panne un dimanche. Clair sur le prix avant de commencer.', 'Travail propre, explications simples, je recommande.', 'Très réactif et de bon conseil. Le numéro est enregistré dans mon téléphone.'],
  devis: ['Devis détaillé reçu en deux jours, chantier tenu dans les délais.', 'Chantier laissé propre chaque soir. Résultat au-delà de nos attentes.', 'Bons conseils sur les matériaux, sans pousser à la dépense.'],
  rdv: ['Rendez-vous facile à prendre, accueil chaleureux.', 'À l’écoute et ponctuel, on se sent en confiance.', 'Je recommande les yeux fermés, j’y vais depuis des années.'],
  resa: ['Un séjour au calme, on reviendra. Accueil aux petits soins.', 'Tout était parfait, de l’accueil jusqu’au départ.', 'Super adresse, réservation simple et rapide.'],
  commande: ['Des produits qui ont du goût, on sent le fait maison.', 'Commande prête à l’heure, rien à redire.', 'Toujours un bon conseil au comptoir. Notre adresse du samedi.'],
};
const INITIALES = ['M.', 'L.', 'K.', 'P.', 'G.', 'R.', 'C.', 'T.', 'B.', 'J.'];
const PRENOMS_AVIS = ['Annie', 'Jean-Yves', 'Morgane', 'Pierre', 'Solenn', 'Hervé', 'Claire', 'Mathieu', 'Gaëlle', 'Patrick', 'Élodie', 'Bernard'];

function initials(nom) {
  return nom.split(/[\s-]+/).filter(w => /^[A-ZÀ-Ý]/.test(w)).slice(0, 2).map(w => w[0]).join('') || nom[0];
}

// Illustration SVG propre à chaque site, tirée de sa graine
function art(site, w = 560, h = 420) {
  const r = rng(site.seed);
  const p = site.palette;
  const blobs = [];
  for (let i = 0; i < 5; i++) {
    const cx = Math.round(r() * w), cy = Math.round(r() * h), rad = Math.round(60 + r() * 140);
    const col = [p.pri, p.acc, p.dark][i % 3];
    blobs.push(`<circle cx="${cx}" cy="${cy}" r="${rad}" fill="${col}" opacity="${(0.12 + r() * 0.25).toFixed(2)}"/>`);
  }
  const lines = [];
  for (let i = 0; i < 6; i++) {
    const y = Math.round(40 + i * (h - 80) / 5);
    lines.push(`<path d="M0 ${y} Q ${w / 2} ${y + Math.round(r() * 60 - 30)} ${w} ${y}" stroke="${p.pri}" stroke-opacity=".18" fill="none" stroke-width="2"/>`);
  }
  const icon = ICONS[CAT_ICON[site.cat]];
  return `<svg class="art" viewBox="0 0 ${w} ${h}" role="img" aria-label="Illustration ${esc(site.metierNom)}" preserveAspectRatio="xMidYMid slice">
<rect width="${w}" height="${h}" fill="${p.bg}"/>${blobs.join('')}${lines.join('')}
<g transform="translate(${w / 2 - 90} ${h / 2 - 90}) scale(7.5)" fill="none" stroke="${p.dark}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${icon}</g>
<circle cx="${w - 70}" cy="70" r="34" fill="${p.acc}"/><text x="${w - 70}" y="80" text-anchor="middle" font-size="26" font-weight="800" fill="${p.dark}" font-family="system-ui">${site.annees}</text>
<text x="${w - 70}" y="122" text-anchor="middle" font-size="12" fill="${p.dark}" font-family="system-ui">ans</text></svg>`;
}

function css(site) {
  const p = site.palette, f = site.font;
  return `:root{--bg:${p.bg};--ink:${p.ink};--pri:${p.pri};--acc:${p.acc};--dark:${p.dark};--head:${f.head};--body:${f.body};--r:14px}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 var(--body);-webkit-font-smoothing:antialiased}
img,svg{max-width:100%}a{color:inherit}h1,h2,h3{font-family:var(--head);line-height:1.12;margin:0 0 .5em;letter-spacing:-.01em}
h1{font-size:clamp(34px,5.4vw,62px)}h2{font-size:clamp(26px,3.4vw,40px)}h3{font-size:20px}
.wrap{max-width:1140px;margin:0 auto;padding:0 22px}.sec{padding:72px 0}.sec.alt{background:#fff}.sec.dark{background:var(--dark);color:#fff}
.i{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.btn{display:inline-flex;align-items:center;gap:10px;padding:14px 22px;border-radius:999px;background:var(--pri);color:#fff;text-decoration:none;font-weight:700;border:0;font:inherit;font-weight:700;cursor:pointer;white-space:nowrap}
.btn.acc{background:var(--acc);color:var(--dark)}.btn.ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 2px currentColor}
.btn:hover{filter:brightness(1.08)}.btn:focus-visible,a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
.kicker{display:inline-block;font-size:13px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--pri);margin-bottom:12px}.dark .kicker{color:var(--acc)}
.lead{font-size:clamp(18px,2vw,21px);opacity:.85;max-width:60ch}
header.site{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid color-mix(in srgb,var(--ink) 10%,transparent)}
header.site .wrap{display:flex;align-items:center;gap:18px;min-height:68px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;font:800 19px/1.1 var(--head)}.mono{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:var(--pri);color:#fff;font:800 15px var(--head);flex:none}
.brand small{display:block;font:500 12px var(--body);opacity:.7}
nav.links{display:flex;gap:22px;margin-left:auto;font-weight:600;font-size:15px}nav.links a{text-decoration:none;opacity:.8}nav.links a:hover{opacity:1;color:var(--pri)}
header.site .btn{padding:10px 16px;font-size:15px}
.grid{display:grid;gap:22px}.g2{grid-template-columns:repeat(2,1fr)}.g3{grid-template-columns:repeat(3,1fr)}.g4{grid-template-columns:repeat(4,1fr)}
.card{background:#fff;border-radius:var(--r);padding:26px;box-shadow:0 1px 2px rgba(0,0,0,.05),0 8px 24px -12px rgba(0,0,0,.18)}.sec.alt .card{background:var(--bg)}
.card .ic{display:grid;place-items:center;width:52px;height:52px;border-radius:14px;background:color-mix(in srgb,var(--pri) 12%,transparent);color:var(--pri);margin-bottom:16px}
.card p{margin:0;opacity:.8}
.hero{padding:64px 0 72px}.hero .grid{align-items:center;grid-template-columns:1.1fr .9fr;gap:48px}
.art{display:block;width:100%;height:auto;border-radius:24px}.artbox{border-radius:24px;overflow:hidden;box-shadow:0 30px 60px -30px rgba(0,0,0,.45)}
.ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.trust{display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:28px;font-size:15px;font-weight:600}.trust span{display:flex;align-items:center;gap:8px}.trust .i{color:var(--pri)}
.price{display:flex;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px dashed color-mix(in srgb,var(--ink) 25%,transparent)}.price b{white-space:nowrap;color:var(--pri)}
.avis .card{position:relative}.stars{color:var(--acc);display:flex;gap:2px;margin-bottom:10px}.stars .i{fill:currentColor;width:18px;height:18px}.avis cite{display:block;margin-top:14px;font-style:normal;font-weight:700;font-size:15px}
.hours{width:100%;border-collapse:collapse}.hours td{padding:10px 0;border-bottom:1px solid color-mix(in srgb,var(--ink) 12%,transparent)}.hours td+td{text-align:right;font-weight:600}
form.demo{display:grid;gap:14px}form.demo label{display:grid;gap:6px;font-weight:600;font-size:15px}
form.demo input,form.demo textarea,form.demo select{font:inherit;padding:13px 14px;border-radius:12px;border:1.5px solid color-mix(in srgb,var(--ink) 20%,transparent);background:#fff;color:var(--ink);width:100%}
form.demo .ok{display:none;padding:14px;border-radius:12px;background:color-mix(in srgb,var(--pri) 12%,#fff);font-weight:600}form.demo.sent .ok{display:block}
footer.site{background:var(--dark);color:#fff;padding:56px 0 30px;font-size:15px}footer.site .grid{grid-template-columns:1.4fr 1fr 1fr}footer.site a{opacity:.85}
footer.site .fine{margin-top:36px;padding-top:20px;border-top:1px solid rgba(255,255,255,.15);opacity:.7;font-size:13px}
.ybar{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:10px;padding:8px 14px;background:#0b1324;color:#fff;font:600 14px/1.2 system-ui,sans-serif}
.ybar a,.ybar button{color:#fff;text-decoration:none;background:rgba(255,255,255,.08);border:0;border-radius:999px;padding:8px 14px;font:inherit;cursor:pointer;white-space:nowrap}
.ybar .yl{display:flex;align-items:center;gap:8px;background:none;padding:0}.ybar .yl svg{width:26px;height:26px}.ybar .sp{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.75;font-weight:500}
.ybar .want{background:linear-gradient(135deg,#3b5bfd,#10b8a6)}.ybar .fav[aria-pressed=true]{background:#e11d48}
.ybar ~ header.site{top:46px}
.mob-call{display:none}.grid>*{min-width:0}h1,h2,h3{overflow-wrap:break-word}.brand{min-width:0}.brand>span:last-child{min-width:0}
@media (max-width:900px){.g3,.g4{grid-template-columns:repeat(2,1fr)}.hero .grid,footer.site .grid,.g2{grid-template-columns:1fr}nav.links{display:none}header.site .btn{margin-left:auto}}
@media (max-width:560px){h1,h2,h3{hyphens:auto}header.site .btn{display:none}.btn{white-space:normal}.g3,.g4{grid-template-columns:1fr}.sec{padding:52px 0}.hero{padding:40px 0 52px}.ybar .sp,.ybar .hide-s{display:none}
 .mob-call{display:flex;position:fixed;left:12px;right:12px;bottom:12px;z-index:40;justify-content:center;box-shadow:0 10px 30px -10px rgba(0,0,0,.5)}body{padding-bottom:76px}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important;animation:none!important}}
`;
}

// ---------- blocs communs ----------
const navFor = s => {
  const items = [['#services', s.produits && ['menu', 'boutique'].includes(s.style) ? 'La carte' : 'Services']];
  if (s.style === 'portfolio') items.push(['#realisations', 'Réalisations']);
  items.push(['#avis', 'Avis'], ['#infos', 'Infos pratiques'], ['#contact', 'Contact']);
  return items.map(([h, l]) => `<a href="${h}">${l}</a>`).join('');
};
function header(s) {
  const a = ACTION[s.action];
  const btn = s.action === 'call' ? `<a class="btn" href="${telHref(s.tel)}">${ico('phone')}${esc(s.tel)}</a>` : `<a class="btn" href="#contact">${ico(a.icon)}${a.label}</a>`;
  return `<header class="site"><div class="wrap"><a class="brand" href="#top"><span class="mono">${esc(initials(s.nom))}</span><span>${esc(s.nom)}<small>${esc(s.metierNom)} · ${esc(s.ville)}</small></span></a><nav class="links" aria-label="Menu">${navFor(s)}</nav>${btn}</div></header>`;
}
function services(s, title) {
  const icons = SERVICE_ICONS[s.cat];
  return `<section class="sec alt" id="services"><div class="wrap"><span class="kicker">${esc(s.metierNom)}</span><h2>${title || 'Ce que nous faisons'}</h2>
<div class="grid g4" style="margin-top:30px">${s.services.map(([t, d], i) => `<div class="card"><div class="ic">${ico(icons[i % 4])}</div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div></div></section>`;
}
function produits(s, title, id = 'tarifs') {
  if (!s.produits) return '';
  return `<section class="sec" id="${id}"><div class="wrap"><div class="grid g2" style="align-items:start;gap:48px"><div><span class="kicker">Tarifs indicatifs</span><h2>${title || 'Nos prix'}</h2><p class="lead">Exemples de prix pour la démonstration : chaque artisan affiche ses propres tarifs.</p></div>
<div>${s.produits.map(([n, p]) => `<div class="price"><span>${esc(n)}</span><b>${esc(p)}</b></div>`).join('')}</div></div></div></section>`;
}
function avis(s) {
  const r = rng(s.seed + 7);
  const list = AVIS[s.action].map(t => [t, PRENOMS_AVIS[Math.floor(r() * PRENOMS_AVIS.length)] + ' ' + INITIALES[Math.floor(r() * INITIALES.length)]]);
  return `<section class="sec avis" id="avis"><div class="wrap"><span class="kicker">Avis clients</span><h2>Ils nous ont fait confiance</h2><p class="lead" style="font-size:15px">Avis d’exemple, affichés pour la démonstration.</p>
<div class="grid g3" style="margin-top:26px">${list.map(([t, n]) => `<figure class="card" style="margin:0"><div class="stars" aria-label="5 étoiles sur 5">${ico('star').repeat(5)}</div><blockquote style="margin:0">${esc(t)}</blockquote><cite>${esc(n)}</cite></figure>`).join('')}</div></div></section>`;
}
function infos(s) {
  const h = HORAIRES[s.cat] || HORAIRES.def;
  return `<section class="sec alt" id="infos"><div class="wrap"><div class="grid g2" style="gap:48px;align-items:start">
<div><span class="kicker">Infos pratiques</span><h2>Horaires</h2><table class="hours"><tbody>${h.map(([d, t]) => `<tr><td>${d}</td><td>${t}</td></tr>`).join('')}</tbody></table></div>
<div><span class="kicker">Où nous trouver</span><h2>${esc(s.ville)}</h2><p class="lead">${esc(s.ville)} (${esc(s.cp)}) et les communes voisines, dans un rayon de 25 km.</p>
<div class="trust"><span>${ico('pin')}${esc(s.cp)} ${esc(s.ville)}</span><span>${ico('phone')}${esc(s.tel)}</span><span>${ico('clock')}Réponse sous 24 h</span></div></div></div></div></section>`;
}
function contact(s) {
  const a = ACTION[s.action];
  let extra = '';
  if (s.action === 'devis') extra = `<label>Type de travaux<select name="type">${s.services.map(([t]) => `<option>${esc(t)}</option>`).join('')}</select></label>`;
  if (s.action === 'rdv') extra = `<label>Prestation<select name="type">${(s.produits || s.services).map(([t]) => `<option>${esc(t)}</option>`).join('')}</select></label><label>Date souhaitée<input type="date" name="date"></label>`;
  if (s.action === 'resa') extra = `<label>Date<input type="date" name="date"></label><label>Nombre de personnes<input type="number" name="nb" min="1" max="30" value="2"></label>`;
  if (s.action === 'commande') extra = `<label>Votre commande<textarea name="commande" rows="3" placeholder="Ex. : 2 pains de campagne pour samedi"></textarea></label>`;
  return `<section class="sec dark" id="contact"><div class="wrap"><div class="grid g2" style="gap:48px;align-items:start">
<div><span class="kicker">Contact</span><h2>${esc(a.form)}</h2><p class="lead">Appelez le <a href="${telHref(s.tel)}" style="color:var(--acc);font-weight:700;white-space:nowrap">${esc(s.tel)}</a> ou laissez un message : réponse dans la journée.</p>
<div class="trust" style="color:#fff"><span>${ico('pin')}${esc(s.ville)}</span><span>${ico('clock')}${s.annees} ans d’expérience</span></div></div>
<form class="demo card" style="color:var(--ink)" data-demo><label>Nom<input name="nom" autocomplete="name" required></label><label>Téléphone<input name="tel" type="tel" autocomplete="tel" required></label>${extra}
<label>Message<textarea name="msg" rows="3"></textarea></label><button class="btn" type="submit">${ico('arrow')}Envoyer</button><p class="ok" role="status">Site de démonstration : rien n’a été envoyé.</p></form></div></div></section>`;
}
function footer(s) {
  return `<footer class="site"><div class="wrap"><div class="grid"><div><div class="brand"><span class="mono" style="background:var(--acc);color:var(--dark)">${esc(initials(s.nom))}</span><span>${esc(s.nom)}</span></div><p style="opacity:.8;max-width:40ch">${esc(s.accroche)}.</p></div>
<div><b>Contact</b><p style="margin:.5em 0"><a href="${telHref(s.tel)}">${esc(s.tel)}</a><br>${esc(s.cp)} ${esc(s.ville)}</p></div><div><b>Navigation</b><p style="margin:.5em 0;display:grid;gap:4px">${navFor(s)}</p></div></div>
<p class="fine">${esc(s.nom)} est une entreprise fictive. Ce site est un modèle de démonstration réalisé par Yolpee, le numéro de téléphone appartient à une tranche réservée à la fiction.</p></div></footer>`;
}
const mobCall = s => `<a class="btn mob-call" href="${s.action === 'call' ? telHref(s.tel) : '#contact'}">${ico(s.action === 'call' ? 'phone' : ACTION[s.action].icon)}${s.action === 'call' ? 'Appeler ' + esc(s.tel) : ACTION[s.action].label}</a>`;
const trust = s => `<div class="trust"><span>${ico('check')}${s.annees} ans d’expérience</span><span>${ico('pin')}${esc(s.ville)} et alentours</span><span>${ico('star')}4,9 / 5 (exemple)</span></div>`;
const ctas = (s, cls = '') => {
  const a = ACTION[s.action];
  const first = s.action === 'call' ? `<a class="btn ${cls}" href="${telHref(s.tel)}">${ico('phone')}${esc(s.tel)}</a>` : `<a class="btn ${cls}" href="#contact">${ico(a.icon)}${a.label}</a>`;
  return `<div class="ctas">${first}<a class="btn ghost" href="#services">Découvrir ${ico('arrow')}</a></div>`;
};

// ---------- les 8 gabarits ----------
const T = {};
T.classique = s => `<section class="hero"><div class="wrap grid"><div><span class="kicker">${esc(s.metierNom)} à ${esc(s.ville)}</span><h1>${esc(s.accroche)}</h1>
<p class="lead">${esc(s.nom)} accompagne particuliers et professionnels depuis ${s.annees} ans, avec un interlocuteur unique du premier appel à la fin du travail.</p>${ctas(s)}${trust(s)}</div>
<div class="artbox">${art(s)}</div></div></section>${services(s)}${produits(s)}
<section class="sec"><div class="wrap"><span class="kicker">Notre façon de travailler</span><h2>Simple, du premier appel à la fin</h2><div class="grid g3" style="margin-top:26px">
${[['Vous appelez', 'On écoute votre besoin et on fixe un passage.'], ['On propose', 'Un prix clair, écrit, avant de commencer.'], ['On réalise', 'Travail soigné, lieux laissés propres.']].map(([t, d], i) => `<div class="card"><div class="ic" style="font:800 22px var(--head)">${i + 1}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></div></section>
${avis(s)}${infos(s)}${contact(s)}`;

T.telephone = s => `<section class="hero sec dark" style="padding:64px 0 80px"><div class="wrap" style="text-align:center"><span class="kicker">${esc(s.metierNom)} · ${esc(s.ville)} et alentours</span>
<h1 style="max-width:18ch;margin:0 auto .4em">${esc(s.accroche)}</h1><p class="lead" style="margin:0 auto">Un problème maintenant ? Appelez directement, c’est ${esc(s.prenom)} qui décroche.</p>
<a href="${telHref(s.tel)}" style="display:inline-flex;align-items:center;gap:16px;margin:34px auto 0;padding:20px 34px;border-radius:22px;background:var(--acc);color:var(--dark);text-decoration:none;font:800 clamp(30px,7vw,58px)/1 var(--head);white-space:nowrap">${ico('phone', 'i big')}${esc(s.tel)}</a>
<p style="opacity:.75;margin-top:16px">Du lundi au samedi, et en urgence le dimanche</p></div></section>
<section class="sec"><div class="wrap"><span class="kicker">Que se passe-t-il ?</span><h2>Choisissez votre situation</h2><div class="grid g4" style="margin-top:26px" data-triage>
${s.services.map(([t, d], i) => `<button class="card" type="button" style="text-align:left;border:0;font:inherit;color:inherit;cursor:pointer" data-msg="${esc(d)}"><div class="ic">${ico(SERVICE_ICONS[s.cat][i])}</div><h3>${esc(t)}</h3><p>${i === 0 ? 'Urgent' : 'Sous 48 h'}</p></button>`).join('')}</div>
<p class="card" role="status" data-triage-out style="margin-top:22px;display:none"></p></div></section>
${services(s, 'Nos interventions')}${avis(s)}${infos(s)}${contact(s)}`;

T.editorial = s => `<section class="hero" style="padding:90px 0 70px"><div class="wrap"><span class="kicker">${esc(s.nom)} — ${esc(s.ville)}</span>
<h1 style="font-size:clamp(40px,7.5vw,92px);max-width:16ch">${esc(s.accroche)}</h1><div class="grid g2" style="margin-top:34px;gap:48px;align-items:end"><p class="lead">Depuis ${s.annees} ans, ${esc(s.prenom)} et son équipe font vivre ce métier avec exigence. Une adresse de ${esc(s.ville)}, à taille humaine.</p>${ctas(s)}</div></div></section>
<div class="wrap"><div class="artbox">${art(s, 1100, 420)}</div></div>
<section class="sec"><div class="wrap">${s.services.map(([t, d], i) => `<div style="display:grid;grid-template-columns:80px 1fr 1.4fr;gap:22px;padding:26px 0;border-top:1px solid color-mix(in srgb,var(--ink) 15%,transparent);align-items:baseline" class="row"><span style="font:800 34px var(--head);color:var(--pri)">0${i + 1}</span><h3 style="font-size:clamp(22px,2.6vw,30px);margin:0">${esc(t)}</h3><p style="margin:0;opacity:.8">${esc(d)}</p></div>`).join('')}</div></section>
<span id="services"></span>${produits(s, 'La sélection')}
<section class="sec dark"><div class="wrap"><blockquote style="margin:0;font:700 clamp(24px,3.4vw,40px)/1.25 var(--head);max-width:26ch">« ${esc(AVIS[s.action][1])} »</blockquote><p style="opacity:.7;margin-top:18px">Avis d’exemple</p></div></section>
${avis(s)}${infos(s)}${contact(s)}`;

T.carte = s => {
  const r = rng(s.seed + 3);
  const towns = Array.from({ length: 7 }, (_, i) => ({ x: 80 + r() * 440, y: 60 + r() * 280, n: ['Le Bourg', 'Kerlann', 'Penker', 'Ty Nevez', 'Le Moulin', 'Kergoat', 'Lanveur'][i] }));
  const map = `<svg viewBox="0 0 600 400" class="art" role="img" aria-label="Zone d’intervention autour de ${esc(s.ville)}"><rect width="600" height="400" fill="#fff"/>
<path d="M0 300 C120 260 200 340 320 290 S520 250 600 280" stroke="${s.palette.pri}" stroke-opacity=".25" stroke-width="18" fill="none"/>
${towns.map(t => `<line x1="300" y1="200" x2="${t.x.toFixed(0)}" y2="${t.y.toFixed(0)}" stroke="${s.palette.ink}" stroke-opacity=".12" stroke-width="2"/>`).join('')}
<circle cx="300" cy="200" r="150" fill="${s.palette.pri}" fill-opacity=".08" stroke="${s.palette.pri}" stroke-dasharray="6 8"/>
${towns.map(t => `<circle cx="${t.x.toFixed(0)}" cy="${t.y.toFixed(0)}" r="6" fill="${s.palette.acc}"/><text x="${(t.x + 10).toFixed(0)}" y="${(t.y + 4).toFixed(0)}" font-size="13" fill="${s.palette.ink}" font-family="system-ui">${t.n}</text>`).join('')}
<circle cx="300" cy="200" r="14" fill="${s.palette.pri}"/><text x="300" y="234" text-anchor="middle" font-size="16" font-weight="700" fill="${s.palette.ink}" font-family="system-ui">${esc(s.ville)}</text></svg>`;
  return `<section class="hero"><div class="wrap grid"><div><span class="kicker">Votre ${esc(s.metierNom.toLowerCase())} de proximité</span><h1>${esc(s.accroche)}</h1>
<p class="lead">Basés à ${esc(s.ville)}, nous intervenons dans toutes les communes à 25 km à la ronde. Pas de frais de déplacement dans la zone.</p>${ctas(s)}
<label style="display:grid;gap:8px;margin-top:26px;font-weight:600;max-width:420px">Vérifiez votre commune<span style="display:flex;gap:8px"><input data-zone placeholder="Ex. : ${esc(s.cp)}" style="flex:1;font:inherit;padding:12px 14px;border-radius:12px;border:1.5px solid color-mix(in srgb,var(--ink) 20%,transparent)"><button class="btn" type="button" data-zone-btn>OK</button></span><span role="status" data-zone-out style="font-weight:500"></span></label></div>
<div class="artbox">${map}</div></div></section>${services(s)}${produits(s)}${avis(s)}${infos(s)}${contact(s)}`;
};

T.menu = s => `<section class="hero"><div class="wrap grid"><div><span class="kicker">${esc(s.metierNom)} · ${esc(s.ville)}</span><h1>${esc(s.accroche)}</h1>
<p class="lead">Une cuisine faite ici, chaque jour, avec ce que les producteurs du coin nous apportent.</p>${ctas(s, 'acc')}${trust(s)}</div>
<div class="card" style="background:var(--dark);color:#fff;padding:34px;border-radius:24px" id="services"><span class="kicker">La carte</span><h2 style="margin-bottom:.3em">Aujourd’hui</h2>
${(s.produits || []).map(([n, p]) => `<div class="price" style="border-color:rgba(255,255,255,.2)"><span>${esc(n)}</span><b style="color:var(--acc)">${esc(p)}</b></div>`).join('')}<p style="opacity:.6;font-size:14px;margin:16px 0 0">Prix d’exemple pour la démonstration.</p></div></div></section>
<section class="sec alt"><div class="wrap"><div class="grid g4">${s.services.map(([t, d], i) => `<div class="card"><div class="ic">${ico(SERVICE_ICONS[s.cat][i])}</div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div></div></section>
<div class="wrap" style="padding-top:60px"><div class="artbox">${art(s, 1100, 360)}</div></div>${avis(s)}${infos(s)}${contact(s)}`;

T.portfolio = s => {
  const r = rng(s.seed + 11);
  const p = s.palette;
  const tiles = s.services.concat(s.services.slice(0, 2)).map(([t], i) => {
    const a = Math.round(r() * 360);
    return `<figure style="margin:0;border-radius:18px;overflow:hidden;position:relative;aspect-ratio:${i % 3 === 0 ? '4/5' : '4/3'};background:linear-gradient(${a}deg,${[p.pri, p.acc, p.dark][i % 3]},${[p.dark, p.pri, p.acc][i % 3]})">
<svg viewBox="0 0 24 24" style="position:absolute;right:-20px;bottom:-20px;width:60%;opacity:.25" fill="none" stroke="#fff" stroke-width="1">${ICONS[SERVICE_ICONS[s.cat][i % 4]]}</svg>
<figcaption style="position:absolute;left:16px;bottom:14px;color:#fff;font-weight:700;text-shadow:0 1px 8px rgba(0,0,0,.4)">${esc(t)} · ${esc(['Chantier', 'Projet', 'Réalisation'][i % 3])} ${2019 + (i % 6)}</figcaption></figure>`;
  });
  return `<section class="hero"><div class="wrap"><span class="kicker">${esc(s.metierNom)} · ${esc(s.ville)}</span><h1 style="max-width:20ch">${esc(s.accroche)}</h1><p class="lead">Quelques réalisations de ces dernières années. Chaque projet commence par une visite et une discussion.</p>${ctas(s)}</div></section>
<section class="sec" id="realisations" style="padding-top:0"><div class="wrap"><div class="grid g3" style="align-items:start">${tiles.join('')}</div><p style="opacity:.6;font-size:14px">Visuels d’illustration pour la démonstration.</p></div></section>
${services(s, 'Nos savoir-faire')}${produits(s)}${avis(s)}${infos(s)}${contact(s)}`;
};

T.rdv = s => {
  const jours = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const r = rng(s.seed + 5);
  const slots = ['9:00', '9:45', '10:30', '11:15', '14:00', '14:45', '15:30', '16:15', '17:00'];
  return `<section class="hero"><div class="wrap grid"><div><span class="kicker">${esc(s.metierNom)} · ${esc(s.ville)}</span><h1>${esc(s.accroche)}</h1>
<p class="lead">Choisissez un créneau, nous confirmons par SMS. Annulation possible jusqu’à la veille.</p>${trust(s)}</div>
<div class="card" style="padding:28px" data-booking><h3 style="margin-bottom:14px">${ico('cal')} Réserver un créneau</h3>
<label style="display:grid;gap:6px;font-weight:600;font-size:15px">Prestation<select data-presta style="width:100%;max-width:100%;font:inherit;padding:12px;border-radius:12px;border:1.5px solid #ccd">${(s.produits || s.services).map(([n, p]) => `<option>${esc(n)}${p && !/\.$/.test(p) ? ' — ' + esc(p) : ''}</option>`).join('')}</select></label>
<div role="group" aria-label="Jour" style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:16px 0">${jours.map((j, i) => `<button type="button" class="day" data-day="${j} ${i + 8}" aria-pressed="${i === 0}" style="border:1.5px solid color-mix(in srgb,var(--ink) 18%,transparent);background:${i === 0 ? 'var(--pri)' : '#fff'};color:${i === 0 ? '#fff' : 'inherit'};border-radius:12px;padding:8px 0;font:600 14px var(--body);cursor:pointer">${j}<br><b>${i + 8}</b></button>`).join('')}</div>
<div role="group" aria-label="Heure" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${slots.map(h => { const busy = r() < 0.3; return `<button type="button" class="slot" ${busy ? 'disabled' : ''} style="border:1.5px solid color-mix(in srgb,var(--pri) 40%,transparent);background:#fff;color:var(--pri);border-radius:10px;padding:10px 0;font:700 15px var(--body);cursor:pointer;${busy ? 'opacity:.35;text-decoration:line-through;cursor:not-allowed' : ''}">${h}</button>`; }).join('')}</div>
<p role="status" data-book-out style="margin:16px 0 0;font-weight:600;min-height:1.6em"></p></div></div></section>
${services(s, 'Prestations')}${produits(s, 'Tarifs')}${avis(s)}${infos(s)}${contact(s)}`;
};

T.boutique = s => `<section class="hero"><div class="wrap grid"><div><span class="kicker">${esc(s.metierNom)} · ${esc(s.ville)}</span><h1>${esc(s.accroche)}</h1>
<p class="lead">Commandez en ligne, retirez en boutique à l’heure qui vous arrange. Paiement sur place.</p>${ctas(s, 'acc')}${trust(s)}</div><div class="artbox">${art(s)}</div></div></section>
<section class="sec alt" id="services"><div class="wrap"><span class="kicker">Click & collect</span><h2>Nos produits</h2><div style="display:grid;grid-template-columns:1fr 320px;gap:26px;margin-top:26px" class="shop">
<div class="grid g3">${(s.produits || []).map(([n, p], i) => `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div style="aspect-ratio:4/3;border-radius:12px;background:linear-gradient(${i * 50}deg,color-mix(in srgb,var(--pri) 25%,#fff),color-mix(in srgb,var(--acc) 35%,#fff));display:grid;place-items:center;color:var(--dark)">${ico(SERVICE_ICONS[s.cat][i % 4], 'i big')}</div><h3 style="font-size:17px;margin:0">${esc(n)}</h3><b style="color:var(--pri)">${esc(p)}</b><button class="btn" type="button" data-add="${esc(n)}" data-price="${esc(p)}" style="padding:10px 14px;font-size:15px;justify-content:center">Ajouter</button></div>`).join('')}</div>
<aside class="card" style="position:sticky;top:130px;align-self:start" aria-live="polite"><h3>${ico('bag')} Mon panier</h3><ul data-cart style="list-style:none;padding:0;margin:0 0 12px;display:grid;gap:6px"><li style="opacity:.6">Panier vide</li></ul><p style="font-weight:800;font-size:20px">Total : <span data-total>0,00 €</span></p><a class="btn" href="#contact" style="width:100%;justify-content:center">Retirer en boutique</a></aside></div>
<p style="opacity:.6;font-size:14px">Boutique de démonstration : aucune commande n’est passée.</p></div></section>
<section class="sec"><div class="wrap"><div class="grid g4">${s.services.map(([t, d], i) => `<div class="card"><div class="ic">${ico(SERVICE_ICONS[s.cat][i])}</div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div></div></section>
${avis(s)}${infos(s)}${contact(s)}`;

// ---------- JS des démos (léger, sans dépendance) ----------
const SCRIPT = `(function(){
var $=function(q,c){return (c||document).querySelector(q)},$$=function(q,c){return Array.prototype.slice.call((c||document).querySelectorAll(q))};
$$('form[data-demo]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();f.classList.add('sent');});});
var out=$('[data-triage-out]');$$('[data-triage] button').forEach(function(b){b.addEventListener('click',function(){out.style.display='block';out.textContent=b.querySelector('h3').textContent+' : '+b.dataset.msg+' Appelez-nous, on vous dit tout de suite quand on peut passer.';});});
var zb=$('[data-zone-btn]');if(zb){zb.addEventListener('click',function(){var v=$('[data-zone]').value.trim(),o=$('[data-zone-out]');o.textContent=v?('Bonne nouvelle : « '+v+' » est dans notre zone (démonstration).'):'Indiquez une commune ou un code postal.';});}
var bk=$('[data-booking]');if(bk){var day=$('.day[aria-pressed=true]',bk).dataset.day;$$('.day',bk).forEach(function(d){d.addEventListener('click',function(){$$('.day',bk).forEach(function(x){x.setAttribute('aria-pressed','false');x.style.background='#fff';x.style.color='inherit';});d.setAttribute('aria-pressed','true');d.style.background='var(--pri)';d.style.color='#fff';day=d.dataset.day;});});
$$('.slot',bk).forEach(function(s){s.addEventListener('click',function(){$('[data-book-out]',bk).textContent='Créneau choisi : '+day+' à '+s.textContent+'. (Démonstration : rien n’est réservé.)';});});}
var cart=$('[data-cart]');if(cart){var items={};var num=function(p){var m=String(p).replace(',','.').match(/[0-9.]+/);return m?parseFloat(m[0]):0};
var draw=function(){var t=0,h='';Object.keys(items).forEach(function(k){var it=items[k];t+=it.q*it.p;h+='<li>'+it.q+' × '+k.replace(/</g,'&lt;')+'</li>';});cart.innerHTML=h||'<li style="opacity:.6">Panier vide</li>';$('[data-total]').textContent=t.toFixed(2).replace('.',',')+' €';};
$$('[data-add]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.add;items[k]=items[k]||{q:0,p:num(b.dataset.price)};items[k].q++;draw();});});}
})();`;

// Barre Yolpee : retour catalogue, favori, « je veux ce site »
const YLOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="yg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b5bfd"/><stop offset="1" stop-color="#10b8a6"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#yg)"/><path d="M20 18l12 15 12-15" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 33v13" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/><circle cx="47" cy="45" r="5" fill="#fff"/></svg>';
function ybar(s, opt) {
  return `<div class="ybar" role="region" aria-label="Barre Yolpee"><a class="yl" href="${opt.base}/" title="Yolpee">${YLOGO}<span class="hide-s">Yolpee</span></a><a href="${opt.base}/exemples/">← <span class="hide-s">Catalogue</span></a>
<span class="sp">Modèle n°${s.n} · ${esc(s.metierNom)} · gabarit ${esc(s.styleNom)}</span><button class="fav" type="button" aria-pressed="false" data-slug="${esc(s.slug)}">♡ <span class="hide-s">Favori</span></button><a class="want" href="${opt.want(s)}">Je veux ce site</a></div>`;
}
const FAV_SCRIPT = (base, api) => `(function(){var b=document.querySelector('.ybar .fav');if(!b)return;var slug=b.dataset.slug,server=false,KEY='yolpee-favs';
function ls(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}function set(on){b.setAttribute('aria-pressed',on?'true':'false');b.firstChild.nodeValue=on?'♥ ':'♡ ';}
${api ? `fetch('${base}/api/me',{credentials:'same-origin'}).then(function(r){return r.ok?r.json():null}).then(function(me){if(me&&me.user&&me.user.favs){server=true;set(me.user.favs.indexOf(slug)>=0);}else set(ls().indexOf(slug)>=0);}).catch(function(){set(ls().indexOf(slug)>=0);});` : 'set(ls().indexOf(slug)>=0);'}
b.addEventListener('click',function(){var on=b.getAttribute('aria-pressed')!=='true';set(on);if(server){fetch('${base}/api/fav',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:slug,on:on})});}else{var f=ls().filter(function(x){return x!==slug});if(on)f.push(slug);try{localStorage.setItem(KEY,JSON.stringify(f))}catch(e){}}});})();`;

function renderDemo(s, opt = {}) {
  opt = Object.assign({ base: '', api: true, want: x => `${opt.base || ''}/compte/demande?modele=${encodeURIComponent(x.slug)}` }, opt);
  const body = T[s.style](s);
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(s.nom)} — ${esc(s.metierNom)} à ${esc(s.ville)} (modèle Yolpee n°${s.n})</title>
<meta name="description" content="Modèle de site vitrine Yolpee pour ${esc(s.metierNom.toLowerCase())} : ${esc(s.accroche)}. Entreprise fictive.">
<meta name="robots" content="noindex,follow"><link rel="icon" href="${opt.base}/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${s.font.css}&display=swap">
<style>${css(s)}.i.big{width:44px;height:44px}@media (max-width:900px){.shop{grid-template-columns:1fr!important}.row{grid-template-columns:56px 1fr!important}.row p{grid-column:2}}</style></head>
<body id="top">${ybar(s, opt)}${header(s)}<main>${body}</main>${footer(s)}${mobCall(s)}<script>${SCRIPT}${FAV_SCRIPT(opt.base, opt.api)}</script></body></html>`;
}

module.exports = { renderDemo, esc, art, YLOGO, ICONS, CAT_ICON };
