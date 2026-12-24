importScripts('cours.js', 'classe.js');
const jour = (d = Date.now()) => new Date(d - new Date(d).getTimezoneOffset() * 60000).toISOString().slice(0, 10);
let file = Promise.resolve(); const suite = f => (file = file.then(f, f));
/* Compte le temps depuis le dernier signe, avec un maximum de 60 s : un ordinateur en veille n'ajoute rien. */
async function compte() {
  if ((await chrome.storage.local.get({ actif: true })).actif === false) return chrome.storage.session.remove('vu');
  const { vu } = await chrome.storage.session.get('vu'), n = Date.now(); let site = null;
  const w = await chrome.windows.getLastFocused().catch(() => null), repos = await chrome.idle.queryState(120);
  if (w && w.focused) { const [t] = await chrome.tabs.query({ active: true, windowId: w.id }); if (t && (repos === 'active' || t.audible)) site = nomSite(t); }
  if (vu && vu.site) { const s = Math.min(60, (n - vu.t) / 1000), j = 'j:' + jour(), d = (await chrome.storage.local.get(j))[j] || {}; if (s > 0) { d[vu.site] = Math.round(((d[vu.site] || 0) + s) * 10) / 10; await chrome.storage.local.set({ [j]: d }); } }
  await chrome.storage.session.set({ vu: { site, t: n } });
}
const note = () => suite(compte);
chrome.tabs.onActivated.addListener(note); chrome.tabs.onUpdated.addListener((_, c) => (c.url || c.title || c.audible != null) && note()); chrome.windows.onFocusChanged.addListener(note); chrome.idle.onStateChanged.addListener(note); chrome.idle.setDetectionInterval(120);
chrome.alarms.create('bat', { periodInMinutes: 0.5 }); chrome.alarms.onAlarm.addListener(async () => { await note(); const l = Object.keys(await chrome.storage.local.get()).filter(k => k.startsWith('j:')).sort(); if (l.length > 90) chrome.storage.local.remove(l.slice(0, -90)); });
chrome.runtime.onMessage.addListener((m, _, r) => { if (m === 'compte') { note().then(() => r(true)); return true; } });
