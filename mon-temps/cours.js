/* Décide si une vidéo ressemble à un cours, avec des mots simples. Tout se passe dans le navigateur. */
const MOTS = 'cours,leçon,exercice,corrigé,correction,démonstration,théorème,révision,résumé de cours,chapitre,méthode,tutoriel,tuto,apprendre,comprendre,expliqué,explication,concours,cpge,prépa,mpsi,pcsi,ptsi,tsi,cnc,bac,examen,annale,maths,mathématiques,algèbre,analyse,intégrale,matrice,probabilité,physique,chimie,mécanique,thermodynamique,optique,électricité,électronique,automatique,asservissement,sciences,ingénieur,arduino,python,programmation,algorithme,solidworks,scilab,matlab,grammaire,vocabulaire,anglais,lecture,crash course,full course,lesson,tutorial,explained,exercise,solved,learn,calculus,algebra,physics,chemistry,math,engineering,programming,university,درس,دروس,شرح,تمرين,تمارين,تصحيح,رياضيات,الفيزياء,فيزياء,الكيمياء,باك,مراجعة,ملخص,امتحان'.split(',');
const NON = 'funny,prank,vlog,trailer,bande annonce,gameplay,highlights,clip officiel,official video,official music video,reaction,try not to laugh,compilation,best of,podcast foot,résumé du match,موسيقى,مقلب,كليب'.split(',');
const plat = s => ' ' + String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652]/g, '').replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim() + ' ';
function estCours(v, r) {
  const chaine = plat(v.chaine), t = plat(v.titre), a = m => { const p = plat(m).trim(); return p && (t.includes(' ' + p + ' ') || (p.length > 4 && t.includes(' ' + p + 's ')) || (/[\u0600-\u06ff]/.test(p) && t.includes(p))); };
  if ((r.chaines || []).some(c => plat(c) === chaine && chaine.trim())) return true;
  if ((r.non || []).some(a) || NON.some(a)) return false;
  return (r.mots || []).some(a) || MOTS.some(a) || v.genre === 'Education';
}
if (typeof module !== 'undefined') module.exports = { estCours };
