"""Assemble les onze extensions en une seule : python3 assembler.py, puis charge le dossier tout-en-un."""
import json, pathlib, re, shutil, zipfile
R = pathlib.Path(__file__).resolve().parent; S = R / 'tout-en-un'
OUTILS = [  # dossier, façon d'ouvrir, nom, phrase
    ('coup-de-pouce', 'clic', 'Coup de Pouce', 'Un indice pour ton exercice'), ('pont-ia', 'cote', 'Pont IA', 'Une question pour quatre IA'),
    ('video-cours', 'clic', 'Vidéo Cours', 'Vitesse, boucle et notes'), ('liste-videos', 'clic', 'Liste de Vidéos', 'Classer une playlist ou un dossier Drive'),
    ('youtube-etudes', 'page', 'YouTube Études', 'Garder seulement les cours'), ('focus-revision', 'page', 'Focus Révision', 'Minuteur et sites bloqués'),
    ('onglets-ranges', 'page', 'Onglets Rangés', 'Un espace par matière'), ('retrouve-moi', 'page', 'Retrouve-moi', 'Garder cette page'),
    ('ecoute-page', 'page', 'Écoute la Page', 'Lire à voix haute'), ('parle-et-clique', 'cote', 'Parle et Clique', 'Commander avec la voix'), ('mon-temps', 'page', 'Mon Temps', 'Travail et distraction')]
if S.exists(): shutil.rmtree(S)
S.mkdir(); perm, fond = set(), []
for d, *_ in OUTILS:
    shutil.copytree(R / d, S / d); m = json.loads((S / d / 'manifest.json').read_text('utf-8')); perm |= set(m.get('permissions', [])); (S / d / 'manifest.json').unlink()
    for h in (S / d).glob('*.html'): t = h.read_text('utf-8'); h.write_text(t.replace('<meta charset="utf-8">', '<meta charset="utf-8"><script src="../portee.js"></script>', 1), 'utf-8')
    f = S / d / 'fond.js'
    if f.exists():
        t = f.read_text('utf-8'); i = re.search(r"importScripts\(([^)]*)\);\n", t); avant = ''
        if i: avant = '\n'.join((S / d / n).read_text('utf-8') for n in re.findall(r"'([^']+)'", i[1])); t = t.replace(i[0], '')
        fond.append(f"// ===== {d}\n((chrome) => {{\n{avant}\n{t}\n}})(porte('{d}'));"); f.unlink()
for d, n in (('youtube-etudes', 'page.js'), ('video-cours', 'panneau.js')):
    p = S / d / n; p.write_text(f"((chrome) => {{\n{p.read_text('utf-8')}\n}})(porte('{d}'));\n", 'utf-8')
for n in ('portee.js', 'menu.html', 'menu.js'): shutil.copy(R / n, S / n)
for n in ('style.css', 'archivo.woff2', 'LICENCE-archivo.txt'): shutil.copy(R / 'mon-temps' / n, S / n)
shutil.copy(R / 'LICENSE', S / 'LICENSE')
for n in ('48.png', '128.png'): shutil.copy(R / f'icone-tout-{n}', S / f'icone-{n}')
(S / 'outils.js').write_text('const OUTILS = ' + json.dumps([dict(id=a, mode=b, nom=c, dit=e) for a, b, c, e in OUTILS], ensure_ascii=False) + ';\n', 'utf-8')
(S / 'fond.js').write_text("importScripts('portee.js', 'outils.js');\n" + '\n'.join(fond) + '''
// ===== menu
chrome.runtime.onMessage.addListener((x, _, r) => { if (!x || !x.lance) return; chrome.tabs.get(x.tab).then(t => clicsOutils[x.lance](t)).then(() => r(true), e => r(String(e))); return true; });
chrome.commands.onCommand.addListener((c, t) => { const o = OUTILS.find(o => o.id === c); if (!o) return; if (o.mode === 'cote') { chrome.sidePanel.setOptions({ path: o.id + '/panneau.html', enabled: true }); chrome.sidePanel.open({ windowId: t.windowId }); } else clicsOutils[c](t); });
// YouTube Études et Mon Temps attendent ton accord.
chrome.runtime.onInstalled.addListener(d => { if (d.reason === 'install') { porte('youtube-etudes').storage.sync.set({ actif: false }); porte('mon-temps').storage.local.set({ actif: false }); } });
''', 'utf-8')
touche = {'coup-de-pouce': 'Alt+Shift+P', 'pont-ia': 'Alt+Shift+I', 'parle-et-clique': 'Alt+Shift+V'}
(S / 'manifest.json').write_text(json.dumps({
    'manifest_version': 3, 'name': "Boîte à Outils d'Étude", 'version': '1.0.0', 'description': "Onze outils pour étudier dans une seule extension : indices, IA, vidéos, onglets, minuteur, voix.", 'minimum_chrome_version': '116',
    'icons': {'48': 'icone-48.png', '128': 'icone-128.png'}, 'action': {'default_title': "Boîte à Outils d'Étude", 'default_popup': 'menu.html'}, 'side_panel': {'default_path': 'pont-ia/panneau.html'}, 'background': {'service_worker': 'fond.js'},
    'permissions': sorted(perm - {'activeTab'}), 'optional_permissions': ['bookmarks'], 'host_permissions': ['http://*/*', 'https://*/*'],
    'content_scripts': [{'matches': ['https://www.youtube.com/*'], 'js': ['portee.js', 'youtube-etudes/cours.js', 'youtube-etudes/page.js'], 'css': ['youtube-etudes/page.css'], 'run_at': 'document_start'}],
    'web_accessible_resources': [{'resources': ['focus-revision/*'], 'matches': ['<all_urls>']}],
    'commands': {'_execute_action': {'suggested_key': {'default': 'Alt+Shift+E'}}, **{k: {'suggested_key': {'default': v}, 'description': next(o[2] for o in OUTILS if o[0] == k)} for k, v in touche.items()}}}, ensure_ascii=False, indent=1), 'utf-8')
with zipfile.ZipFile(R / 'tout-en-un.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(S.rglob('*')):
        if f.is_file(): z.write(f, f.relative_to(R))
print('Prêt :', S)
