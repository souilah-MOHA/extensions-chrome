const DEFAUT = { actif: true, accueil: true, cote: true, shorts: true, com: false, bloque: true, chaines: [], mots: [], non: [] };
let r = { ...DEFAUT }, hote = null, derniere = '', permis = new Set(), essais = 0;
const texte = s => { const e = document.querySelector(s); return e ? (e.content || e.textContent || '').trim() : ''; };
const peint = () => { for (const k of ['accueil', 'cote', 'shorts', 'com']) document.documentElement.classList.toggle('ye-' + k, r.actif && r[k]); };
const el = (n, css, t, f) => { const x = document.createElement(n); x.style.cssText = css; if (t) x.textContent = t; if (f) x.onclick = f; return x; };
const retire = () => { if (hote) hote.remove(); hote = null; };
function ecran(titre, sous, boutons) {
  if (hote) return; hote = el('div', 'all:initial;position:fixed;inset:0;z-index:2147483646'); const o = hote.attachShadow({ mode: 'closed' }), f = el('div', 'position:absolute;inset:0;background:#0a2a2d;color:#e9f3f1;font:18px/1.5 system-ui,sans-serif;display:grid;place-content:center;justify-items:start;gap:14px;padding:24px');
  f.append(el('div', 'font-size:36px;font-weight:700;line-height:1.15', titre), el('div', 'max-width:38ch;color:#b3cbc9', sous)); const l = el('div', 'display:flex;flex-wrap:wrap;gap:10px'); boutons.forEach(([t, g], i) => l.append(el('button', `font:600 16px system-ui;cursor:pointer;padding:10px 18px;border-radius:4px;border:1px solid #ffcf33;${i ? 'background:none;color:#e9f3f1' : 'background:#ffcf33;color:#0a2a2d'}`, t, g))); f.append(l); o.append(f); document.documentElement.append(hote);
}
function video() { const id = new URLSearchParams(location.search).get('v'), t = texte('ytd-watch-metadata h1, h1.ytd-watch-metadata, #title h1'); return { id, titre: t, chaine: texte('ytd-watch-metadata ytd-channel-name a, #owner ytd-channel-name a'), genre: texte('meta[itemprop="genre"]') }; }
function controle() {
  peint(); if (!r.actif) return retire(); const p = location.pathname;
  if (p !== derniere.split('?')[0] || location.href !== derniere) { derniere = location.href; essais = 0; retire(); }
  if (p.startsWith('/shorts') && r.shorts) { document.querySelectorAll('video').forEach(v => v.pause()); return ecran('Les Shorts sont cachés', 'Cherche plutôt un cours.', [['Chercher un cours', () => location.assign('/')]]); }
  if (p !== '/watch' || !r.bloque) return retire(); const v = video(); if (permis.has(v.id)) return retire();
  if ((!v.titre || !v.chaine) && essais++ < 20) return; if (!v.titre || estCours(v, r)) return retire();
  document.querySelectorAll('video').forEach(x => x.pause());
  ecran('Ce n’est pas un cours ?', `« ${v.titre.slice(0, 90)} »`, [['Retour', () => (history.length > 1 ? history.back() : location.assign('/'))], ['Regarder quand même', () => { permis.add(v.id); controle(); }], ...(v.chaine ? [[`Toujours autoriser ${v.chaine.slice(0, 30)}`, () => { r.chaines = [...r.chaines, v.chaine]; chrome.storage.sync.set({ chaines: r.chaines }); controle(); }]] : [])]);
}
chrome.storage.sync.get(DEFAUT).then(x => { r = x; controle(); setInterval(controle, 500); }); chrome.storage.onChanged.addListener(c => { for (const k in c) r[k] = c[k].newValue ?? DEFAUT[k]; controle(); });
