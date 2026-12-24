const $ = s => document.querySelector(s), el = (n, t, f) => { const x = document.createElement(n); if (t != null) x.textContent = t; if (f) x.onclick = f; return x; };
const dis = (t, action) => { $('#dit').replaceChildren(t + ' '); if (action) { const b = el('button', action[0], action[1]); b.className = 'lien'; $('#dit').append(b); } };
const onglets = () => chrome.tabs.query({ currentWindow: true }), web = u => /^https?:/.test(u || ''), s = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;
const site = u => new URL(u).hostname.replace(/^www\./, ''), sansAncre = u => u.replace(/#(?![!/]).*$/, '');
const doubles = l => { const g = new Map(), r = []; for (const t of [...l].sort((a, b) => (b.active || b.pinned) - (a.active || a.pinned))) { if (!web(t.url)) continue; const k = sansAncre(t.url); if (g.has(k)) { if (!t.pinned && !t.active) r.push(t); } else g.set(k, 1); } return r; };
async function montre() {
  const l = await onglets(), d = doubles(l).length; $('#n').textContent = s(l.length, 'onglet') + (l.length > 1 ? ' ouverts' : ' ouvert'); $('#doubles').textContent = d ? `Fermer ${s(d, 'doublon')}` : 'Aucun doublon'; $('#doubles').disabled = !d;
  const q = $('#q').value.trim().toLowerCase(); $('#liste').replaceChildren(...(q ? (await chrome.tabs.query({})).filter(t => (t.title + ' ' + t.url).toLowerCase().includes(q)).slice(0, 30).map(t => { const li = el('li'); li.append(el('button', t.title || t.url, async () => { await chrome.tabs.update(t.id, { active: true }); await chrome.windows.update(t.windowId, { focused: true }); window.close(); })); return li; }) : []));
}
const groupes = async l => { const g = {}; for (const t of l) if (t.groupId >= 0 && !g[t.groupId]) { const x = await chrome.tabGroups.get(t.groupId); g[t.groupId] = { titre: x.title || '', couleur: x.color }; } return g; };
async function ouvre(x) { // rouvre les onglets, épinglés et groupes compris
  const n = new Map(); for (const u of x.onglets || x.urls.map(url => ({ url }))) { const t = await chrome.tabs.create({ url: u.url, active: false, pinned: !!u.epingle }); if (u.groupe != null) n.set(u.groupe, [...(n.get(u.groupe) || []), t.id]); }
  for (const [k, ids] of n) { const id = await chrome.tabs.group({ tabIds: ids }); await chrome.tabGroups.update(id, { title: x.groupes[k].titre, color: x.groupes[k].couleur }); }
}
async function gardes() {
  const { listes = [] } = await chrome.storage.local.get('listes'); $('#noms').replaceChildren(...listes.map(x => { const o = el('option'); o.value = x.nom; return o; }));
  $('#gardes').replaceChildren(...listes.map((x, i) => { const li = el('li'), n = el('span', `${x.nom} (${(x.onglets || x.urls).length})`), o = el('button', 'Ouvrir', async () => { await ouvre(x); dis('Espace rouvert.'); montre(); }), e = el('button', 'Effacer', async () => { await chrome.storage.local.set({ listes: listes.filter((_, j) => j !== i) }); await gardes(); dis('Espace effacé.', ['Annuler', async () => { await chrome.storage.local.set({ listes }); gardes(); dis('Espace remis.'); }]); }); e.className = 'lien'; li.append(n, o, e); return li; }));
}
async function garde(ferme) {
  const l = (await onglets()).filter(t => web(t.url)); if (!l.length) return dis('Aucun site ouvert à garder.'); const { listes = [] } = await chrome.storage.local.get('listes'), nom = $('#nom').value.trim() || new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }), x = { nom, groupes: await groupes(l), onglets: l.map(t => ({ url: t.url, epingle: t.pinned, groupe: t.groupId >= 0 ? t.groupId : null })) }, i = listes.findIndex(y => y.nom.toLowerCase() === nom.toLowerCase());
  if (i >= 0) listes.splice(i, 1); listes.unshift(x); await chrome.storage.local.set({ listes }); $('#nom').value = ''; await gardes();
  if (ferme) { await chrome.tabs.create({}); await chrome.tabs.remove(l.map(t => t.id)); } dis(`${i >= 0 ? 'Espace mis à jour' : 'Espace gardé'} : ${s(l.length, 'onglet')}.`);
}
$('#q').oninput = montre; $('#q').onkeydown = e => { if (e.key === 'Enter') { const b = $('#liste button'); if (b) b.click(); } };
$('#doubles').onclick = async () => { const d = doubles(await onglets()), u = d.map(t => t.url); await chrome.tabs.remove(d.map(t => t.id)); await montre(); dis(`${s(u.length, 'doublon')} fermé${u.length > 1 ? 's' : ''}.`, ['Rouvrir', async () => { for (const x of u) await chrome.tabs.create({ url: x, active: false }); montre(); dis('C’est rouvert.'); }]); };
$('#grouper').onclick = async () => { const g = new Map(), C = ['blue', 'green', 'yellow', 'red', 'purple', 'cyan', 'orange', 'pink', 'grey']; for (const t of await onglets()) if (web(t.url) && !t.pinned) g.set(site(t.url), [...(g.get(site(t.url)) || []), t.id]); let n = 0; for (const [k, ids] of g) if (ids.length > 1) { const id = await chrome.tabs.group({ tabIds: ids }); await chrome.tabGroups.update(id, { title: k.split('.').slice(-2)[0], color: C[n++ % C.length] }); } dis(n ? `${s(n, 'groupe')} créé${n > 1 ? 's' : ''}.` : 'Il faut au moins deux onglets du même site.'); };
$('#degrouper').onclick = async () => { const l = (await onglets()).filter(t => t.groupId >= 0); if (l.length) await chrome.tabs.ungroup(l.map(t => t.id)); dis(l.length ? 'Groupes enlevés.' : 'Aucun groupe.'); };
$('#veille').onclick = async () => { let n = 0; for (const t of await onglets()) if (!t.active && !t.discarded && !t.audible && web(t.url)) { try { await chrome.tabs.discard(t.id); n++; } catch (e) { /* onglet protégé */ } } montre(); dis(n ? `${s(n, 'onglet')} en veille. Un clic le${n > 1 ? 's' : ''} recharge.` : 'Rien à mettre en veille.'); };
$('#garder').onsubmit = e => { e.preventDefault(); garde(false); }; $('#fermer').onclick = () => garde(true);
montre(); gardes();
