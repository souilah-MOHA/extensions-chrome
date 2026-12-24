# Extensions Chrome utiles

Quatre petites extensions gratuites pour étudier et naviguer plus facilement. Sans compte, sans publicité, sans clé. **[Voir et télécharger](https://souilah-moha.github.io/extensions-chrome/)**

*Four free Chrome extensions: voice control, video study panel, tab tidying and a focus timer. The interface is in French; voice commands work in French, English and Darija.*

| Extension | À quoi elle sert | Raccourci |
|---|---|---|
| **Parle et Clique** | Commander Chrome avec la voix : « ouvre YouTube », « montre les numéros », « 12 », « lis la page » | Alt+Maj+V |
| **Vidéo Cours** | Vitesse, passage en boucle, captures et notes avec le temps de la vidéo | Alt+Maj+C |
| **Onglets Rangés** | Trouver un onglet, fermer les doublons, grouper par site, garder pour plus tard | Alt+Maj+O |
| **Focus Révision** | Minuteur, sites bloqués pendant la séance, temps par matière | |

## Installer

1. Télécharge le fichier `.zip` de l'extension et décompresse-le.
2. Ouvre `chrome://extensions` et active le **Mode développeur**, en haut à droite.
3. Clique sur **Charger l'extension non empaquetée** et choisis le dossier.

Garde ce dossier : si tu l'effaces, l'extension disparaît. Fonctionne aussi dans Edge et Brave, sauf la voix qui dépend du navigateur.

## Autorisations et vie privée

- **Parle et Clique** peut agir sur tous les sites, sinon elle ne peut pas cliquer pour toi. Elle demande un « oui » avant un bouton comme Payer, Envoyer ou Supprimer, et n'écrit jamais dans un champ de mot de passe. Chrome envoie ta voix au service vocal de Google pour la comprendre.
- **Vidéo Cours** agit seulement sur la page où tu cliques sur son icône.
- **Onglets Rangés** lit le titre et l'adresse de tes onglets.
- **Focus Révision** demande ton accord pour chaque site à bloquer.

Les notes, les listes et le journal restent dans ton navigateur. Aucune extension n'envoie de données à l'auteur.

## Limites

- Pas encore sur le Chrome Web Store : pas de mise à jour automatique.
- Chrome interdit aux extensions d'agir sur ses propres pages et sur le Web Store.
- La liste des boutons qui demandent un « oui » repose sur des mots : elle peut en oublier. Ne l'utilise pas pour une banque ou un achat.
- Certains sites interdisent la capture d'image de leurs vidéos.

## Tests

`node verifier.js` vérifie 34 phrases en français, anglais et darija. Les quatre extensions ont aussi été essayées dans Chromium avec des pages de test. La reconnaissance de la voix n'a pas pu être testée automatiquement.

## Inspiration et auteur

L'idée de parler pour cliquer vient de [Freefall](https://github.com/walidboulanouar/freefall), un assistant vocal libre pour ordinateur. Le code ici est différent et ne reprend rien de ce projet. Police Archivo : licence OFL. Code : licence MIT.

Mohammed Souilah, étudiant en CPGE TSI à Oujda (Maroc). Projet réalisé avec l'aide de Claude (IA).
