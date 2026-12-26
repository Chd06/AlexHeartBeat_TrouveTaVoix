# Alex'HeartBeat et Trouve Ta Voix

Site vitrine en HTML, CSS et JavaScript purs : ni framework, ni build.

## Modifier le site

| Pour changer… | Fichier |
| --- | --- |
| L'adresse e-mail, les réseaux sociaux et l'éventail de l'accueil | `data/config.js` |
| Un album ou un single | `data/musique.js` |
| Un livre | `data/livres.js` |
| Une offre ou un tarif Trouve Ta Voix | `data/offres.js` |
| Le menu et le pied de page | `js/layout.js` |
| Les couleurs | début de `css/style.css` |

Chaque fichier de `data/` commence par un mode d'emploi. Pour ajouter une fiche, copiez un bloc `{ ... },` et modifiez-le. L'`id` doit être unique, sans espace ni accent.

**Une sortie « À venir » est publiée ?** Passez `aVenir` à `false`, puis renseignez `annee`, `pochette` et les liens des plateformes.

## Publier sur GitHub Pages

Dans le dépôt : Settings, Pages, « Deploy from a branch », choisissez la branche et le dossier `/ (root)`. Tous les chemins sont relatifs, le site fonctionne donc dans un sous-dossier.

**Référencement :** chaque page contient `<meta name="robots" content="noindex">`, qui demande aux moteurs de recherche de ne pas l'afficher. Retirez cette ligne des 7 fichiers `.html` au lancement officiel.

Polices : Young Serif et Instrument Sans, hébergées dans `fonts/` (licence SIL OFL).
