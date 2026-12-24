/* L'heure de fin est enregistrée : le minuteur reste juste même si Chrome met l'extension en sommeil. */
const lit = async () => ({ travail: 25, repos: 5, matiere: '', sites: ['youtube.com', 'instagram.com', 'tiktok.com', 'facebook.com'], actifs: [], journal: [], etat: null, ...(await chrome.storage.local.get()) });
async function bloque(sites) {
  const anciennes = (await chrome.declarativeNetRequest.getDynamicRules()).map(r => r.id);
  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: anciennes, addRules: sites.length ? [{ id: 1, action: { type: 'redirect', redirect: { extensionPath: '/pause.html' } }, condition: { requestDomains: sites, resourceTypes: ['main_frame'] } }] : [] });
}
const jour = d => new Date(d - new Date(d).getTimezoneOffset() * 60000).toISOString().slice(0, 10);
async function lance(phase) {
  const c = await lit(), min = phase === 'travail' ? c.travail : c.repos, debut = Date.now(), fin = debut + min * 60000;
  await chrome.storage.local.set({ etat: { phase, debut, fin, matiere: c.matiere } }); await chrome.alarms.create('fin', { when: fin }); chrome.alarms.create('badge', { periodInMinutes: 1 });
  const permis = []; if (phase === 'travail') for (const s of c.actifs) if (await chrome.permissions.contains({ origins: [`http://*.${s}/*`, `https://*.${s}/*`] })) permis.push(s); await bloque(permis);
  if (permis.length) for (const t of await chrome.tabs.query({ url: permis.flatMap(s => [`http://*.${s}/*`, `https://*.${s}/*`]) })) chrome.tabs.reload(t.id); badge();
}
async function note(jusqua) { const c = await lit(), e = c.etat; if (!e || e.phase !== 'travail') return; const min = Math.round((Math.min(jusqua, e.fin) - e.debut) / 60000); if (min > 0) await chrome.storage.local.set({ journal: [...c.journal, { j: jour(e.debut), m: e.matiere || 'Révision', min }].slice(-2000) }); }
async function arrete() { await note(Date.now()); await chrome.storage.local.set({ etat: null }); await chrome.alarms.clearAll(); await bloque([]); badge(); }
async function fini() { const { etat } = await lit(); if (!etat) return; await note(etat.fin); const travail = etat.phase === 'travail'; await chrome.storage.local.set({ etat: null }); await chrome.alarms.clearAll(); await bloque([]); chrome.notifications.create({ type: 'basic', iconUrl: 'icone-128.png', title: travail ? 'Bravo, séance terminée' : 'La pause est finie', message: travail ? 'Lève-toi, bois de l’eau, repose tes yeux.' : 'Prêt pour une nouvelle séance ?' }); if (travail) await lance('repos'); else badge(); }
async function badge() { const { etat } = await lit(); chrome.action.setBadgeBackgroundColor({ color: etat && etat.phase === 'repos' ? '#2f8f5b' : '#0b6b6b' }); chrome.action.setBadgeText({ text: etat ? String(Math.max(0, Math.ceil((etat.fin - Date.now()) / 60000))) : '' }); }
async function reprend() { const { etat } = await lit(); if (etat && etat.fin <= Date.now()) return fini(); if (!etat) await bloque([]); badge(); }
chrome.alarms.onAlarm.addListener(a => (a.name === 'fin' ? fini() : badge())); chrome.runtime.onStartup.addListener(reprend); chrome.runtime.onInstalled.addListener(reprend);
chrome.runtime.onMessage.addListener((m, _, r) => { (m === 'arrete' ? arrete() : m === 'reprend' ? reprend() : lance(m)).then(() => r(true), e => r(String(e))); return true; });
