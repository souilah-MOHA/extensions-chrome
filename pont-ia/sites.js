const SITES = [{ id: 'chatgpt', nom: 'ChatGPT', url: 'https://chatgpt.com/' }, { id: 'gemini', nom: 'Gemini', url: 'https://gemini.google.com/app' }, { id: 'claude', nom: 'Claude', url: 'https://claude.ai/new' }, { id: 'deepseek', nom: 'DeepSeek', url: 'https://chat.deepseek.com/' }];
const motif = s => new URL(s.url).origin + '/*', siteDe = u => { try { const o = new URL(u).origin; return SITES.find(s => new URL(s.url).origin === o); } catch (e) { return null; } };
const attend = ms => new Promise(r => setTimeout(r, ms));
/* Donne une commande à la page d'une IA. */
async function agis(tabId, c) { await chrome.scripting.executeScript({ target: { tabId }, files: ['page.js'] }); return (await chrome.scripting.executeScript({ target: { tabId }, func: x => window.pontIa(x), args: [c] }))[0].result; }
async function ongletDe(s, neuf) { const l = neuf ? [] : await chrome.tabs.query({ url: motif(s) }); return l.sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0))[0] || chrome.tabs.create({ url: s.url, active: false }); }
async function envoie(s, texte, valide, neuf) {
  const t = await ongletDe(s, neuf); for (let i = 0; i < 40; i++) { try { if ((await chrome.tabs.get(t.id)).status === 'complete' && (await agis(t.id, { t: 'pret' }))) break; } catch (e) { /* la page charge */ } await attend(500); }
  try { return { ...(await agis(t.id, { t: 'ecris', texte, valide })), tab: t.id }; } catch (e) { return { ok: false, msg: 'Page inaccessible. Connecte-toi à ce site.', tab: t.id }; }
}
