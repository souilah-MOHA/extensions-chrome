/* Agit dans la page. Ne remplit jamais un mot de passe et demande un oui avant un bouton qui paie, envoie ou supprime. */
(() => {
  if (window.parleEtClique) return;
  const simple = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
  const DANGER = /\b(pay|payer|paie|acheter|achete|buy|purchase|commander|order|checkout|envoyer|send|publier|post|publish|supprimer|delete|remove|effacer|resilier|unsubscribe|confirmer|confirm|virement|transfer|transferer|desactiver|deconnexion|log ?out|sign ?out)\b/;
  let hote = null, liste = [], attente = null;
  const nomDe = e => (e.getAttribute('aria-label') || (e.matches('input,textarea,select') ? (e.labels && e.labels[0] && e.labels[0].innerText) || e.placeholder || (/^(submit|button|reset)$/.test(e.type) ? e.value : '') || e.name : e.innerText) || e.title || (e.querySelector('img[alt]') || {}).alt || '').replace(/\s+/g, ' ').trim();
  const visible = e => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false; const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.opacity === '0' || e.disabled) return false; const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)), t = document.elementFromPoint(x, y); return !t || e.contains(t) || t.contains(e) || (hote && t === hote); };
  const S = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[role=tab],[role=menuitem],[role=checkbox],[role=option],[onclick],[contenteditable=""],[contenteditable=true]';
  const tous = vus => { const l = [...document.querySelectorAll(S)].filter(e => (vus ? visible(e) : e.getClientRects().length && !e.disabled)); return l.filter(e => !l.some(p => p !== e && p.contains(e) && p.matches('a,button'))); };
  const cache = () => { if (hote) hote.remove(); hote = null; liste = []; };
  function numerote(l) {
    cache(); liste = l.slice(0, 150); hote = document.createElement('div'); hote.style.cssText = 'all:initial;position:fixed;inset:0;pointer-events:none;z-index:2147483647'; const o = hote.attachShadow({ mode: 'closed' });
    liste.forEach((e, i) => { const r = e.getBoundingClientRect(), b = document.createElement('span'); b.textContent = i + 1; b.style.cssText = `position:fixed;left:${Math.max(0, Math.min(innerWidth - 30, r.left - 6))}px;top:${Math.max(0, Math.min(innerHeight - 20, r.top - 8))}px;background:#ffcf33;color:#0a2a2d;font:700 13px/1.3 Arial,sans-serif;padding:1px 5px;border-radius:3px;border:1px solid #0a2a2d`; o.append(b); });
    document.documentElement.append(hote); return liste.length;
  }
  const champ = e => e.matches('textarea,select,[contenteditable=""],[contenteditable=true]') || (e.matches('input') && !/^(submit|button|reset|checkbox|radio|file|image)$/.test(e.type));
  function agit(e, sur) {
    const n = nomDe(e) || 'cet élément'; if (!sur && !champ(e) && (DANGER.test(simple(n)) || DANGER.test(simple(e.value)))) { attente = e; return { ok: true, demande: true, msg: `Je clique vraiment sur « ${n.slice(0, 60)} » ? Dis oui ou non.` }; }
    cache(); attente = null; e.scrollIntoView({ block: 'center' }); if (champ(e)) { e.focus(); return { ok: true, msg: `Champ « ${n.slice(0, 60)} » choisi. Dis « écris… ».` }; } e.focus(); e.click(); return { ok: true, msg: `Clic sur « ${n.slice(0, 60)} ».` };
  }
  function trouve(nom) {
    const q = simple(nom), m = q.split(' '), note = e => { const n = simple(nomDe(e)); return !n ? 0 : n === q ? 5 : n.startsWith(q + ' ') ? 4 : (' ' + n + ' ').includes(' ' + q + ' ') ? 3 : n.includes(q) ? 2 : m.length > 1 && m.every(x => n.includes(x)) ? 1 : 0; };
    let l = tous(false).map(e => [note(e), e]).filter(x => x[0]); const h = Math.max(0, ...l.map(x => x[0])); l = l.filter(x => x[0] === h).map(x => x[1]); return l.length > 1 && l.every(e => e.href && e.href === l[0].href) ? [l[0]] : l;
  }
  const ecrit = () => { const a = document.activeElement; if (a && a.matches && a.matches('input,textarea,[contenteditable=""],[contenteditable=true]') && champ(a)) return a; return tous(true).find(e => champ(e) && !e.matches('select') && e.type !== 'password'); };
  window.parleEtClique = c => {
    const g = innerHeight * 0.8, defile = f => { const montre = !!hote; cache(); const z = document.scrollingElement, avant = z.scrollTop; f(z); if (z.scrollTop === avant) { const b = [...document.querySelectorAll('main,div,section')].filter(e => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.clientHeight > innerHeight / 2)[0]; if (b) f(b); } if (montre) setTimeout(() => numerote(tous(true)), 60); return { ok: true, msg: '' }; };
    switch (c.t) {
      case 'bas': return defile(z => z.scrollBy(0, g)); case 'haut': return defile(z => z.scrollBy(0, -g)); case 'fin': return defile(z => z.scrollTo(0, z.scrollHeight)); case 'debut': return defile(z => z.scrollTo(0, 0));
      case 'numeros': { const n = numerote(tous(true)); return { ok: true, msg: n ? `${n} numéros. Dis un numéro.` : 'Rien à cliquer ici.' }; } case 'cache': cache(); return { ok: true, msg: 'Numéros cachés.' };
      case 'oui': if (!attente || !attente.isConnected) return { ok: false, msg: 'Rien à confirmer.' }; return agit(attente, true); case 'non': attente = null; return { ok: true, msg: 'Annulé.' };
      case 'clique': { attente = null; if (c.n) { const e = liste[c.n - 1]; return e && e.isConnected ? agit(e) : { ok: false, msg: hote ? `Pas de numéro ${c.n}.` : 'Dis d’abord « montre les numéros ».' }; } const l = trouve(c.nom); if (l.length === 1) return agit(l[0]); if (!l.length) return { ok: false, rien: true, msg: `Je ne trouve pas « ${c.nom} ».` }; l[0].scrollIntoView({ block: 'center' }); const v = l.filter(visible), n = numerote(v.length ? v : l); return { ok: true, msg: `${n} choix. Dis un numéro.` }; }
      case 'ecris': { const e = ecrit(); if (!e) return { ok: false, msg: 'Je ne vois pas de champ de texte.' }; if (e.type === 'password') return { ok: false, msg: 'Je n’écris pas les mots de passe. Tape-le toi-même.' }; e.focus(); if (!document.execCommand('insertText', false, c.texte)) { if ('value' in e) { e.value += c.texte; e.dispatchEvent(new Event('input', { bubbles: true })); } } return { ok: true, msg: 'C’est écrit.' }; }
      case 'vide': { const e = ecrit(); if (!e) return { ok: false, msg: 'Je ne vois pas de champ de texte.' }; e.focus(); if ('value' in e) e.select(); else getSelection().selectAllChildren(e); document.execCommand('delete'); return { ok: true, msg: 'Texte effacé.' }; }
      case 'valide': { const e = document.activeElement, f = e && e.form; if (!f) return { ok: false, msg: 'Choisis d’abord un champ, ou dis « clique sur… ».' }; const b = f.querySelector('button:not([type=button]):not([type=reset]),input[type=submit]'), recherche = !f.querySelector('input[type=password]') && (f.getAttribute('role') === 'search' || e.type === 'search' || /^(q|query|search|search_query|recherche)$/i.test(e.name)); if (b) return agit(b, recherche); f.requestSubmit(); return { ok: true, msg: 'Validé.' }; }
      case 'video': { const v = [...document.querySelectorAll('video')].sort((a, b) => b.clientWidth * b.clientHeight - a.clientWidth * a.clientHeight)[0]; if (!v) return { ok: false, msg: 'Pas de vidéo ici.' }; if (v.paused) { v.play(); return { ok: true, msg: 'Lecture.' }; } v.pause(); return { ok: true, msg: 'Pause.' }; }
      case 'lis': { const s = String(getSelection()).trim(), z = document.querySelector('article,main,[role=main]') || document.body, p = [...z.querySelectorAll('h1,h2,h3,p,li')].filter(e => e.getClientRects().length && !e.closest('nav,footer,header,aside')).map(e => e.innerText.trim()).filter(t => t.length > 1); return { ok: true, lire: (s || p.join('\n') || z.innerText).slice(0, 20000), langue: document.documentElement.lang || '' }; }
    }
  };
})();
