/* Nettoie et numérote les noms. */
const net = s => String(s).replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF]/gu, '').replace(/^\s*(?:#?\d{1,3}\s*[-_.):]+\s*)+/, '').replace(/\s*[|]\s*/g, ' - ').replace(/#\S+/g, '').replace(/\s+/g, ' ').replace(/^[-\s]+|[-\s]+$/g, '').trim();
const chapitreDe = s => { const m = String(s).match(/\b(?:chap(?:itre|\.)?|chapter|ch\.?)\s*(\d{1,2})\b|(?:الفصل|الباب)\s*(\d{1,2})/i); return m ? +(m[1] || m[2]) : 0; };
const numero = (i, n) => String(i).padStart(Math.max(2, String(n).length), '0');
function nomme(videos, o) { let i = 0, avant = null; return videos.map(v => { if (o.parChapitre && v.chapitre !== avant) { i = 0; avant = v.chapitre; } i++; const n = numero(i, videos.length), c = v.chapitre && o.parChapitre ? `Ch${numero(v.chapitre, 9)} - ` : ''; return `${c}${n} - ${o.nettoie ? net(v.titre) || v.titre : v.titre}`; }); }
/* Fait un petit programme Google Apps Script : la personne le lance elle-même dans son compte. */
function script(id, o) { return `// 1. Lance « apercu » : rien ne change, tu vois les nouveaux noms.
// 2. Lance « renommer » si la liste est bonne. 3. « annuler » remet les anciens noms.
const DOSSIER = ${JSON.stringify(id)}, VIDEOS_SEULEMENT = ${!!o.videos}, NETTOIE = ${!!o.nettoie};
function liste_() {
  const f = DriveApp.getFolderById(DOSSIER).getFiles(), l = [];
  while (f.hasNext()) { const x = f.next(); if (!VIDEOS_SEULEMENT || String(x.getMimeType()).indexOf('video/') === 0) l.push(x); }
  const cle = s => s.toLowerCase().replace(/\\d+/g, n => n.padStart(6, '0'));
  l.sort((a, b) => cle(a.getName()) < cle(b.getName()) ? -1 : 1);
  return l.map((x, i) => {
    const nom = x.getName(), p = nom.lastIndexOf('.'), fin = p > 0 && nom.length - p <= 6 ? nom.slice(p) : '';
    let base = fin ? nom.slice(0, p) : nom;
    if (NETTOIE) base = base.replace(/^\\s*(?:#?\\d{1,3}\\s*[-_.):]+\\s*)+/, '').replace(/_+/g, ' ').replace(/\\s+/g, ' ').trim() || base;
    return { x: x, avant: nom, apres: String(i + 1).padStart(Math.max(2, String(l.length).length), '0') + ' - ' + base + fin };
  });
}
function apercu() { liste_().forEach(v => console.log(v.avant + '  =>  ' + v.apres)); }
function renommer() {
  const l = liste_(), s = PropertiesService.getUserProperties(); Object.keys(s.getProperties()).filter(k => k.indexOf('nom_') === 0).forEach(k => s.deleteProperty(k));
  l.forEach(v => { s.setProperty('nom_' + v.x.getId(), v.avant); v.x.setName(v.apres); }); console.log(l.length + ' fichiers renommés');
}
function annuler() { const p = PropertiesService.getUserProperties().getProperties(); let n = 0; Object.keys(p).filter(k => k.indexOf('nom_') === 0).forEach(k => { DriveApp.getFileById(k.slice(4)).setName(p[k]); n++; }); console.log(n + ' anciens noms remis'); }
`; }
if (typeof module !== 'undefined') module.exports = { net, chapitreDe, nomme, script };
