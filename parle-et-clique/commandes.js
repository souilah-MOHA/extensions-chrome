/* Transforme une phrase en commande. Aucun service extérieur : de simples mots-clés en français, anglais et darija. */
const SITES = { youtube: 'https://www.youtube.com/', google: 'https://www.google.com/', gmail: 'https://mail.google.com/', drive: 'https://drive.google.com/', github: 'https://github.com/', whatsapp: 'https://web.whatsapp.com/', instagram: 'https://www.instagram.com/', facebook: 'https://www.facebook.com/', linkedin: 'https://www.linkedin.com/', wikipedia: 'https://fr.wikipedia.org/', claude: 'https://claude.ai/', chatgpt: 'https://chatgpt.com/', gemini: 'https://gemini.google.com/', traduction: 'https://translate.google.com/', maps: 'https://www.google.com/maps', 'يوتيوب': 'https://www.youtube.com/', 'جوجل': 'https://www.google.com/', 'غوغل': 'https://www.google.com/', 'واتساب': 'https://web.whatsapp.com/', 'فيسبوك': 'https://www.facebook.com/', 'انستغرام': 'https://www.instagram.com/' };
const NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, one: 1, two: 2, three: 3, four: 4, five: 5, seven: 7, eight: 8, nine: 9, ten: 10, 'واحد': 1, 'جوج': 2, 'تلاتة': 3, 'ربعة': 4, 'خمسة': 5 };
const simple = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/[’`]/g, "'").replace(/[.,!?;:«»"]+(?=\s|$)|^[«"]+/g, '').replace(/\s+/g, ' ').trim();
const nombre = s => (/^\d{1,3}$/.test(s) ? +s : NOMBRES[s] || null);
const SIMPLES = [
  ['oui', /^(oui|ok|d'accord|vas-y|confirme|yes|نعم|اه|ايه)$/], ['non', /^(non|annule|annuler|no|cancel|لا)$/],
  ['stop', /^(stop|arrete|arrete-toi|arrete de lire|tais-toi|silence|سكت|حبس|باراكا)$/], ['dormir', /^(micro coupe|coupe le micro|arrete d'ecouter|stop listening|طفي الميكرو)$/],
  ['fin', /^((va )?tout en bas|(va a la )?fin de (la )?page|bottom|go to the bottom)$/], ['debut', /^((va )?tout en haut|(va au )?debut de (la )?page|top|go to the top)$/],
  ['bas', /^(descends?|descendre|plus bas|en bas|bas|scroll down|down|go down|هبط|نزل|لتحت)$/], ['haut', /^(monte|monter|remonte|plus haut|en haut|haut|scroll up|up|go up|طلع|لفوق)$/],
  ['retour', /^(retour|reviens|page precedente|recule|go back|back|رجع|رجع لور)$/], ['avant', /^(avance|page suivante|forward|go forward)$/], ['recharge', /^(actualise|recharge|rafraichis|actualiser|recharger|reload|refresh)( la page)?$/],
  ['nouvel', /^((ouvre )?un )?(nouvel onglet|new tab|open a new tab)$/], ['ferme', /^(ferme(r)?( l'onglet| cet onglet)?|close( the| this)? tab|سد|سد الصفحة)$/], ['suivant', /^(onglet suivant|next tab)$/], ['precedent', /^(onglet precedent|previous tab)$/],
  ['numeros', /^((montre|affiche)( moi)?( les)? (numeros|chiffres|nombres|liens)|numeros|show numbers|numbers|(وري |وريني )?(الارقام|النمرات))$/], ['cache', /^((cache|enleve)( les)? (numeros|chiffres|nombres)|hide numbers)$/],
  ['valide', /^(valide|valider|entree|envoie|enter|submit|صيفط)$/], ['vide', /^(efface( le texte| tout)?|clear( text)?|مسح)$/],
  ['lis', /^(lis|lire|lis( moi)? (la page|le texte|ca)|read( the page| this)?|قرا|قرا ليا)$/], ['zoom', /^(zoom|zoome|agrandis|plus grand|zoom in|كبر)$/], ['dezoom', /^(dezoom|dezoome|reduis|plus petit|zoom out|صغر)$/],
  ['video', /^((mets? )?(la )?(video )?(en )?pause|(mets? )?pause( la video)?|(lance|joue|demarre)( la video)?|play|play video|pause video)$/], ['aide', /^(aide|help|commandes|عاون|عاوني)$/]
];
function comprends(phrase) {
  const s = simple(phrase); if (!s) return null; let m;
  for (const [t, r] of SIMPLES) if (r.test(s)) return { t };
  if (nombre(s)) return { t: 'clique', n: nombre(s) };
  if ((m = s.match(/^(?:cherche|recherche|search for|search|قلب على|قلب ليا على|بحث على)\s+(.+?)\s+(?:sur|on|dans|في|ف)\s+(youtube|يوتيوب)$/))) return { t: 'va', url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(m[1]), nom: `${m[1]} sur YouTube` };
  if ((m = s.match(/^(?:cherche|recherche|search for|search|قلب على|قلب ليا على|بحث على)\s+(.+)$/))) return { t: 'cherche', q: m[1] };
  if ((m = s.match(/^(?:cliques|clique|click|clic|appuie|press|كليكي|ورك)\s*(?:sur le|sur la|sur les|sur l'|sur|on the|on|على)?\s*(?:numero|bouton|lien|number|button|link)?\s*(.+)$/))) return nombre(m[1]) ? { t: 'clique', n: nombre(m[1]) } : { t: 'clique', nom: m[1] };
  if ((m = s.match(/^(?:numero|number|نمرة|رقم)\s+(.+)$/)) && nombre(m[1])) return { t: 'clique', n: nombre(m[1]) };
  if ((m = String(phrase).trim().match(/^(?:[ée]cris|tape|type|write|كتب)\s+(.+)$/i))) return { t: 'ecris', texte: m[1] };
  if ((m = s.match(/^(?:ouvre|ouvrir|va sur|va a|aller sur|open|go to|حل|حل ليا|سير ل)\s+(?:le site\s+|la page\s+|les?\s+|la\s+|l'|the\s+)?(.+)$/))) {
    const n = m[1].replace(/ point /g, '.').replace(/ dot /g, '.'); if (SITES[n]) return { t: 'va', url: SITES[n], nom: n };
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}(\/\S*)?$/.test(n)) return { t: 'va', url: 'https://' + n, nom: n }; return { t: 'clique', nom: n, sinon: n };
  }
  return SITES[s] ? { t: 'va', url: SITES[s], nom: s } : { t: 'inconnu', s };
}
if (typeof module !== 'undefined') module.exports = { comprends };
