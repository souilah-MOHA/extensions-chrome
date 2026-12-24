/* Remplace les informations privées par des étiquettes, avant l'envoi. La table reste dans la mémoire du navigateur. */
const REGLES = [['CLE', /\b(?:sk-[\w-]{16,}|gh[pousr]_\w{20,}|github_pat_\w{20,}|AIza[\w-]{30,}|AKIA[0-9A-Z]{16}|xox[abprs]-[\w-]{10,})\b/g], ['EMAIL', /\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b/g], ['IBAN', /\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){3,7}(?:[ ]?[A-Z0-9]{1,3})?\b/g], ['CARTE', /\b(?:\d[ -]?){13,16}\b/g], ['TEL', /(?<![\w.])(?:\+|00)\d{1,3}[ .-]?(?:\(0\)[ .-]?)?\d(?:[ .-]?\d){6,11}(?!\w)|(?<![\w.])0[5-8](?:[ .-]?\d{2}){4}(?!\w)/g], ['IP', /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g], ['CIN', /\b[A-Z]{1,2}\d{5,6}\b/g], ['NOM', /(?<=\b(?:M\.|Mr\.?|Mme|Mlle|Dr\.?|Pr\.?|Monsieur|Madame|[Jj]e m['’]appelle|[Mm]y name is)\s)[A-ZÀ-Ý][\p{L}'’-]+(?:\s[A-ZÀ-Ý][\p{L}'’-]+)?/gu]];
const luhn = s => { const d = s.replace(/\D/g, ''); let n = 0; for (let i = 0; i < d.length; i++) { let x = +d[d.length - 1 - i]; if (i % 2) { x *= 2; if (x > 9) x -= 9; } n += x; } return d.length >= 13 && n % 10 === 0; };
function masque(texte, noms = [], table = {}) {
  const inv = new Map(Object.entries(table).map(([k, v]) => [v.toLowerCase(), k])), met = (g, v) => { if (inv.has(v.toLowerCase())) return inv.get(v.toLowerCase()); let i = 1; while (table[`[${g}_${i}]`]) i++; const k = `[${g}_${i}]`; table[k] = v; inv.set(v.toLowerCase(), k); return k; }; let t = texte;
  for (const [g, r] of REGLES) t = t.replace(r, v => (g === 'CARTE' && !luhn(v) ? v : met(g, v.trim()) + (v.endsWith(' ') ? ' ' : '')));
  for (const n of noms.map(x => x.trim()).filter(x => x.length > 1).sort((a, b) => b.length - a.length)) t = t.replace(new RegExp(`(?<![\\p{L}\\p{N}_])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}_])`, 'giu'), (v, p, tout) => (/\[[A-Z]*$/.test(tout.slice(0, p)) ? v : met('NOM', v)));
  return { texte: t, table };
}
const demasque = (t, table) => Object.entries(table || {}).reduce((s, [k, v]) => s.split(k).join(v), t);
if (typeof module !== 'undefined') module.exports = { masque, demasque };
