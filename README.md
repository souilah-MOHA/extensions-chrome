# Extensions Chrome utiles

Onze outils gratuits pour étudier et naviguer plus facilement, dans une seule extension ou séparément. Sans compte, sans publicité, sans clé. **[Voir et télécharger](https://souilah-moha.github.io/extensions-chrome/)**

*Eleven free Chrome extensions for students: exercise hints, multi-AI prompts, distraction-free YouTube, voice control, tabs and more. The interface is in French; voice commands work in French, English and Darija.*

| Extension | À quoi elle sert | Raccourci |
|---|---|---|
| **Coup de Pouce** | Un indice pour ton exercice, sans voir la solution. Avec lecteur PDF, traduction et cartes. | Alt+Maj+P |
| **YouTube Études** | Garde les cours et cache l’accueil, les Shorts et les suggestions. |  |
| **Vidéo Cours** | Vitesse, passage en boucle, captures et notes avec le temps. | Alt+Maj+C |
| **Liste de Vidéos** | Numérote et classe une playlist YouTube ou un dossier Drive. |  |
| **Focus Révision** | Un minuteur qui bloque les sites pendant ta séance. |  |
| **Pont IA** | Une question pour quatre IA, puis compare, continue ailleurs ou exporte en PDF. | Alt+Maj+I |
| **Parle et Clique** | Commande Chrome avec ta voix, en français, anglais et darija. | Alt+Maj+V |
| **Onglets Rangés** | Un espace d’onglets par matière, à fermer et rouvrir en un clic. | Alt+Maj+O |
| **Retrouve-moi** | Garde une page avec une image et un résumé, puis retrouve-la avec un mot. | Alt+Maj+R |
| **Écoute la Page** | Écoute un article, même après avoir fermé l’onglet. | Alt+Maj+E |
| **Mon Temps** | Vois ton temps de travail et de distraction, sans rien envoyer. |  |

## Installer

1. Télécharge [`tout-en-un.zip`](tout-en-un.zip) (tous les outils dans une extension), ou le `.zip` d'un seul outil, et décompresse-le.
2. Ouvre `chrome://extensions` et active le **Mode développeur**, en haut à droite.
3. Clique sur **Charger l'extension non empaquetée** et choisis le dossier.

Garde ce dossier : si tu l'effaces, l'extension disparaît. N'installe pas les deux versions d'un même outil.

Dans la version tout-en-un, **YouTube Études** et **Mon Temps** sont arrêtés au départ : tu les actives toi-même. Raccourci du menu : Alt+Maj+E.

Pour assembler la version tout-en-un depuis le code : `python3 assembler.py`. Fonctionne aussi dans Edge et Brave, sauf la voix qui dépend du navigateur.

## Vie privée

Aucune extension n'envoie de données à l'auteur. Les notes, pages, cartes et statistiques restent dans ton navigateur. Les IA et la voix utilisent des services en ligne : voir [la page de confidentialité](https://souilah-moha.github.io/extensions-chrome/confidentialite.html).

- **Parle et Clique** peut agir sur tous les sites, sinon elle ne peut pas cliquer pour toi. Elle demande un « oui » avant un bouton comme Payer ou Supprimer, mais peut en oublier : ne l'utilise pas pour une banque.
- **Pont IA** agit seulement sur ChatGPT, Gemini, Claude et DeepSeek.
- **Mon Temps** garde le nom des sites, jamais les adresses complètes.
- Les autres agissent sur la page où tu cliques, ou demandent ton accord.
- La version tout-en-un réunit toutes ces autorisations : elle peut agir sur tous les sites. Pour donner moins d'accès, installe un seul outil.

## Limites

- Pas encore sur le Chrome Web Store : pas de mise à jour automatique.
- **Pont IA** et **YouTube Études** dépendent de la structure des sites. Si un site change, il faut les corriger.
- **Pont IA** : le masquage peut oublier une information. Les équations Word ont été vérifiées avec Pandoc, pas encore dans Microsoft Word.
- **Coup de Pouce** : les indices demandent une clé Gemini gratuite, ou un copier-coller dans ton IA. L'IA peut se tromper.
- **Liste de Vidéos** ne peut pas renommer les vidéos des autres sur YouTube. Pour Drive, elle prépare un programme Google Apps Script que tu lances toi-même.
- **Écoute la Page** ne crée pas de fichier audio et ne lit pas les PDF.
- **YouTube Études** reconnaît les cours avec des mots du titre : elle peut se tromper.

## Tests

`node verifier.js` vérifie les phrases, le masquage, la numérotation et le tri des cours. Les extensions ont été essayées dans Chromium avec des pages de test. L'écriture dans Gemini et ChatGPT a été vérifiée sur les vrais sites, sans envoyer. Pas encore testé : la vraie voix, un envoi réel et la vraie clé Gemini.

## Bibliothèques

- [PDF.js 4.10.38](https://github.com/mozilla/pdf.js), licence Apache 2.0 (Coup de Pouce)
- [KaTeX 0.16.11](https://github.com/KaTeX/KaTeX), licence MIT (Coup de Pouce, Pont IA)
- [Marked 15.0.7](https://github.com/markedjs/marked), licence MIT (Coup de Pouce, Pont IA)

## Inspiration et auteur

L'idée de parler pour cliquer vient de [Freefall](https://github.com/walidboulanouar/freefall), un assistant vocal libre pour ordinateur. Le code ici est différent et ne reprend rien de ce projet. Police Archivo : licence OFL. Code : licence MIT.

Mohammed Souilah, étudiant en CPGE TSI à Oujda (Maroc). Projet réalisé avec l'aide de Claude (IA).
