/* Tout-en-un : chaque outil garde son dossier, ses données et ses alarmes, comme une extension séparée. */
globalThis.porte ||= (() => {
  const cache = {}, vrai = globalThis.chrome, clics = (globalThis.clicsOutils ||= {});
  const enveloppe = (o, plus) => new Proxy(o, { get: (t, k) => { if (k in plus) return plus[k]; const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; }, set: (t, k, v) => ((plus[k] = v), true) });
  return id => (cache[id] ||= (() => {
    const P = id + '/', ote = o => Object.fromEntries(Object.entries(o).filter(([k]) => k.startsWith(P)).map(([k, v]) => [k.slice(P.length), v])), met = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [P + k, v])), lien = u => (u && !/^[a-z-]+:/i.test(u) ? P + u : u), ecoute = (ev, f) => ({ addListener: g => ev.addListener(f(g)) });
    const zone = n => { const z = vrai.storage[n]; return enveloppe(z, { get: async k => { if (k == null) return ote(await z.get(null)); if (typeof k === 'object' && !Array.isArray(k)) return ote(await z.get(met(k))); return ote(await z.get([].concat(k).map(x => P + x))); }, set: o => z.set(met(o)), remove: k => z.remove([].concat(k).map(x => P + x)), clear: async () => z.remove(Object.keys(await z.get(null)).filter(k => k.startsWith(P))), onChanged: ecoute(z.onChanged, g => c => { c = ote(c); if (Object.keys(c).length) g(c); }) }); };
    const S = {}, F = {
      storage: () => { const s = { onChanged: ecoute(vrai.storage.onChanged, g => (c, a) => { c = ote(c); if (Object.keys(c).length) g(c, a); }) }; return new Proxy(s, { get: (t, k) => (k in t ? t[k] : (t[k] = zone(k))) }); },
      tabs: () => enveloppe(vrai.tabs, { create: o => vrai.tabs.create({ ...o, ...(o && o.url ? { url: lien(o.url) } : {}) }) }),
      scripting: () => enveloppe(vrai.scripting, { executeScript: o => vrai.scripting.executeScript(o.files ? { ...o, files: ['portee.js', ...o.files.map(f => P + f)] } : o) }),
      runtime: () => enveloppe(vrai.runtime, { sendMessage: m => vrai.runtime.sendMessage({ outil: id, m }), onMessage: ecoute(vrai.runtime.onMessage, g => (x, s, r) => (x && x.outil === id && !x.lance ? g(x.m, s, r) : undefined)) }),
      alarms: () => enveloppe(vrai.alarms, { create: (n, o) => vrai.alarms.create(P + n, o), clear: n => vrai.alarms.clear(P + n), clearAll: async () => { for (const a of await vrai.alarms.getAll()) if (a.name.startsWith(P)) await vrai.alarms.clear(a.name); }, onAlarm: ecoute(vrai.alarms.onAlarm, g => a => { if (a.name.startsWith(P)) g({ ...a, name: a.name.slice(P.length) }); }) }),
      action: () => enveloppe(vrai.action, { onClicked: { addListener: g => (clics[id] = g) } }), sidePanel: () => enveloppe(vrai.sidePanel, { setPanelBehavior: () => {} }),
      notifications: () => enveloppe(vrai.notifications, { create: o => vrai.notifications.create({ ...o, iconUrl: lien(o.iconUrl) }) }),
      declarativeNetRequest: () => enveloppe(vrai.declarativeNetRequest, { updateDynamicRules: o => vrai.declarativeNetRequest.updateDynamicRules({ ...o, addRules: (o.addRules || []).map(r => (r.action.redirect ? { ...r, action: { ...r.action, redirect: { extensionPath: '/' + id + r.action.redirect.extensionPath } } } : r)) }) })
    };
    return new Proxy(vrai, { get: (t, k) => (F[k] && vrai[k] ? (S[k] ||= F[k]()) : t[k]) });
  })());
})();
if (location.protocol === 'chrome-extension:' && globalThis.document && /^\/[\w-]+\/[\w-]+\.html$/.test(location.pathname)) {
  globalThis.chrome = porte(location.pathname.split('/')[1]);
  if (location.search === '?menu') addEventListener('DOMContentLoaded', () => { const a = document.createElement('a'); a.href = '../menu.html'; a.textContent = 'Tous les outils'; a.style.cssText = 'display:inline-block;margin-bottom:.7rem;color:inherit'; document.body.prepend(a); });
}
