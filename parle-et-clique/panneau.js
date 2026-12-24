const $ = s => document.querySelector(s), Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
let reco = null, ecoute = false;
const dis = (p, r, mal) => { if (p != null) $('#phrase').textContent = p; $('#rep').textContent = r; $('#rep').className = mal ? 'mal' : ''; };
const onglet = async () => (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
async function page(c) {
  const t = await onglet();
  try { await chrome.scripting.executeScript({ target: { tabId: t.id }, files: ['page.js'] }); return (await chrome.scripting.executeScript({ target: { tabId: t.id }, func: x => window.parleEtClique(x), args: [c] }))[0].result || { ok: true, msg: '' }; } catch (e) { return { ok: false, msg: 'Chrome protège cette page. Va sur un autre site, par exemple « ouvre Wikipedia ».' }; }
}
function lis(t, langue) {
  speechSynthesis.cancel(); const bouts = t.match(/[^.!?\n]{1,180}(?:[.!?\n]+|\s|$)|\S{1,180}/g) || []; const l = langue || $('#langue').value; bouts.filter(b => b.trim()).forEach(b => { const u = new SpeechSynthesisUtterance(b); u.lang = l; speechSynthesis.speak(u); });
}
async function fais(phrase) {
  const c = comprends(phrase); if (!c) return; const t = await onglet(), fini = m => dis(phrase, m);
  switch (c.t) {
    case 'inconnu': return dis(phrase, 'Je n’ai pas compris. Regarde les exemples plus bas.', true);
    case 'aide': return fini('Les commandes sont dans la liste plus bas.');
    case 'stop': speechSynthesis.cancel(); return fini('Lecture arrêtée.'); case 'dormir': speechSynthesis.cancel(); coupe(); return fini('Micro coupé.');
    case 'va': await chrome.tabs.update(t.id, { url: c.url }); return fini(`J’ouvre ${c.nom}.`);
    case 'cherche': await chrome.search.query({ text: c.q, disposition: 'NEW_TAB' }); return fini(`Je cherche « ${c.q} ».`);
    case 'retour': case 'avant': try { await chrome.tabs[c.t === 'retour' ? 'goBack' : 'goForward'](t.id); return fini('C’est fait.'); } catch (e) { return dis(phrase, 'Il n’y a pas d’autre page.', true); }
    case 'recharge': await chrome.tabs.reload(t.id); return fini('Page rechargée.'); case 'nouvel': await chrome.tabs.create({}); return fini('Nouvel onglet.'); case 'ferme': await chrome.tabs.remove(t.id); return fini('Onglet fermé.');
    case 'suivant': case 'precedent': { const l = await chrome.tabs.query({ currentWindow: true }), i = l.findIndex(x => x.id === t.id), n = l[(i + (c.t === 'suivant' ? 1 : -1) + l.length) % l.length]; await chrome.tabs.update(n.id, { active: true }); return fini(n.title || 'C’est fait.'); }
    case 'zoom': case 'dezoom': { const z = await chrome.tabs.getZoom(t.id); await chrome.tabs.setZoom(t.id, Math.min(3, Math.max(0.5, z * (c.t === 'zoom' ? 1.2 : 1 / 1.2)))); return fini('C’est fait.'); }
  }
  const r = await page(c); if (r.lire != null) { lis(r.lire, r.langue); return fini('Je lis. Dis « stop » pour arrêter.'); }
  if (r.rien && c.sinon) { await chrome.search.query({ text: c.sinon, disposition: 'NEW_TAB' }); return fini(`Je cherche « ${c.sinon} ».`); }
  dis(phrase, r.msg || 'C’est fait.', !r.ok);
}
function coupe() { ecoute = false; if (reco) reco.stop(); $('#micro').textContent = 'Parler'; $('#micro').classList.remove('ecoute'); }
async function autorise() {
  try { const p = await navigator.permissions.query({ name: 'microphone' }); if (p.state === 'granted') return true; } catch (e) { return true; }
  chrome.tabs.create({ url: 'micro.html' }); dis('', 'Autorise le micro dans l’onglet ouvert, puis reviens ici.'); return false;
}
async function demarre() {
  if (!Reco) return dis('', 'Ce navigateur ne comprend pas la voix. Écris tes commandes.', true); if (!await autorise()) return;
  reco = new Reco(); reco.lang = $('#langue').value; reco.continuous = true; reco.interimResults = true;
  reco.onresult = e => { const r = e.results[e.resultIndex], p = r[0].transcript.trim(); if (!r.isFinal) { $('#phrase').textContent = p; return; } if (speechSynthesis.speaking && !/^(stop|dormir)$/.test((comprends(p) || {}).t)) return; fais(p); };
  reco.onerror = e => { if (e.error === 'not-allowed') { coupe(); dis('', 'Le micro est bloqué. Autorise-le dans Chrome.', true); } else if (e.error === 'network') { coupe(); dis('', 'La voix a besoin d’Internet. Écris tes commandes.', true); } };
  reco.onend = () => { if (ecoute) setTimeout(() => { try { if (ecoute) reco.start(); } catch (e) { /* déjà lancé */ } }, 250); };
  ecoute = true; reco.start(); $('#micro').textContent = 'J’écoute. Clique pour couper'; $('#micro').classList.add('ecoute'); dis('', 'Parle maintenant.');
}
$('#micro').onclick = () => (ecoute ? coupe() : demarre());
$('#ecrit').onsubmit = e => { e.preventDefault(); const t = $('#texte').value.trim(); if (t) fais(t); $('#texte').value = ''; };
chrome.storage.local.get('langue').then(r => { if (r.langue) $('#langue').value = r.langue; });
$('#langue').onchange = () => { chrome.storage.local.set({ langue: $('#langue').value }); if (ecoute) { coupe(); setTimeout(demarre, 400); } };
