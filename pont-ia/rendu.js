/* Markdown et formules LaTeX vers HTML. Tout le HTML reçu est neutralisé : une réponse d'IA ne peut rien exécuter. */
const sur = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const R = new marked.Marked({ gfm: true, breaks: false, renderer: { html: t => sur(t.text), image: t => sur(t.text || ''), link(t) { return /^https?:/i.test(t.href) ? `<a href="${sur(t.href)}" target="_blank" rel="noopener">${this.parser.parseInline(t.tokens)}</a>` : this.parser.parseInline(t.tokens); } } });
/* Met les formules de côté, pour que le Markdown ne les abîme pas. */
function separe(md) {
  const f = [], c = [], garde = (l, s, b) => { f.push([s, b]); return `\uE000${f.length - 1}\uE001`; };
  let t = String(md).replace(/[\uE000-\uE003]/g, '').replace(/(^|\n)( *)(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:\n\2\3|$)|`[^`\n]+`/g, m => { c.push(m); return `\uE002${c.length - 1}\uE003`; });
  t = t.replace(/\$\$([\s\S]+?)\$\$/g, (m, s) => garde(m, s, 1)).replace(/\\\[([\s\S]+?)\\\]/g, (m, s) => garde(m, s, 1)).replace(/\\\(([\s\S]+?)\\\)/g, (m, s) => garde(m, s, 0)).replace(/(^|[^\\$\w])\$(?!\s)([^$\n]+?)(?<!\s)\$(?![\d\w])/g, (m, a, s) => a + garde(m, s, 0));
  return { t: t.replace(/\uE002(\d+)\uE003/g, (_, i) => c[i]), f };
}
function rendu(md) {
  const { t, f } = separe(md);
  return R.parse(t).replace(/\uE000(\d+)\uE001/g, (_, i) => katex.renderToString(f[i][0].trim(), { displayMode: !!f[i][1], throwOnError: false, strict: 'ignore', trust: false, maxSize: 20, maxExpand: 500 }));
}
