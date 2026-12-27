# Alex'Heartbeat

Site vitrine en HTML, CSS et JavaScript purs : ni framework, ni build. Chemins relatifs, compatible GitHub Pages.

## Modifier le contenu

Tout se trouve dans `data/`, en JSON. Chaque liste contient des fiches qui ont toutes les mêmes champs : pour en ajouter une, copiez un bloc `{ ... }`, changez son `id` (unique, sans espace ni accent) et laissez `""` dans les champs inconnus.

| Pour changer… | Fichier |
| --- | --- |
| E-mail, téléphone, réseaux, photo d'accueil, clé du formulaire, objets du formulaire | `data/configuration.json` |
| Albums, singles, autres | `data/musique.json` |
| Livres, méditations, autres | `data/lecture.json` |
| Offres et tarifs Trouve Ta Voix | `data/offres.json` |
| Prestations Alex'Heartbeat | `data/prestations.json` |

### Créations

- `type` : `album`, `single` ou `autre` pour la musique ; `livre`, `meditation` ou `autre` pour la lecture.
- `date` : `"2026"`, `"2026-06"` ou `"2026-06-12"`. Seul ce qui est connu est affiché.
- `a_venir` : `true` place la fiche en tête avec la mention « À venir ». Repassez à `false` à la sortie.
- `sortie_apres` : à utiliser quand seule l'année est connue, avec l'`id` de la création précédente. La fiche est alors classée juste au-dessus.
- `exemple` : `true` affiche « Exemple ».
- `couverture` : chemin d'une image, par exemple `images/ma-pochette.jpg`. Vide : un visuel provisoire est dessiné. Pour la lecture, `motif` choisit ce dessin : `souffle`, `soleil` ou `portee`.
- `lien` : adresse facultative, affichée sous forme de bouton « Découvrir ».

Le tri est automatique : à venir, puis du plus récent au plus ancien, puis les fiches sans date.

### Photo de l'accueil

Déposez la photo dans `images/` (verticale ou carrée, sujet centré, fond sombre de préférence), puis renseignez `photo_accueil` (`"images/ma-photo.jpg"`) et `photo_accueil_description` dans `data/configuration.json`. Elle prend place à droite du nom.

### Formulaire

Tant que `web3forms_cle` est vide, le formulaire ouvre un e-mail prérempli. Pour un envoi direct, créez une clé sur web3forms.com avec l'adresse de réception, puis collez-la dans `web3forms_cle`. Cette clé est prévue pour être publique. « Message envoyé » n'apparaît que si le service confirme l'envoi.

## Modifier la présentation

Menu et pied de page : `js/layout.js`. Couleurs : début de `css/style.css`. Visuels originaux : `images/visuels/`.

Après une modification de `css/` ou `js/`, changez le numéro `?v=2.3.0` dans toutes les pages `.html` pour que les visiteurs reçoivent la nouvelle version. Les fichiers de `data/` n'en ont pas besoin.

## Voir le site sur son ordinateur

Les données sont chargées par le navigateur : un double-clic sur `index.html` ne suffit pas. Lancez `python3 -m http.server` dans le dossier, puis ouvrez `http://localhost:8000`.

## Publier sur GitHub Pages

Settings, Pages, « Deploy from a branch », puis la branche et le dossier `/ (root)`.

`musique.html`, `livres.html` et `contact.html` redirigent vers les nouvelles pages : gardez-les pour les anciens liens.

Chaque page contient `<meta name="robots" content="noindex">`, qui demande aux moteurs de recherche de ne pas l'afficher. Retirez cette ligne au lancement officiel.

Polices hébergées dans `fonts/` : Cormorant Garamond et Instrument Sans (licence SIL OFL).
