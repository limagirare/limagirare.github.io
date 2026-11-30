# Mes photos par moi

Galerie photo statique (HTML / CSS / JS) hébergée sur **GitHub Pages**. Aucun serveur, aucun PHP.

## Contenu du dépôt

```
index.html  aviron.html  style.css  ui.js  script.js  aviron.js  logo.png
generate_data.py                 ← génère les JSON et les miniatures
.github/workflows/generate-data.yml   ← (optionnel) le fait automatiquement sur GitHub
data/    gallery.json  aviron.json     ← générés, ne pas modifier à la main
thumbs/  …                             ← miniatures générées
img/     …                             ← TES photos (voir ci-dessous)
```

Tous les fichiers sont à la racine du dépôt, sauf ceux des dossiers indiqués.

## Ajouter des photos à la galerie principale (`index.html`)

1. Crée un dossier par groupe (un groupe = un carrousel) : `img/vacances/`
2. Mets-y tes photos (`.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`).
3. Ajoute un fichier `img/vacances/metadata.json` :

```json
{
  "groupId": "vacances",
  "theme": "nature",
  "defaultDisplayInGrid": true,
  "images": [
    { "filename": "lac.jpg", "title": "Le lac", "description": "Au lever du soleil" },
    { "filename": "foret.jpg", "title": "La forêt", "displayInGrid": false }
  ]
}
```

- `theme` : `mix`, `art`, `nature`, `ville`, `sport` ou `animaux` (doit correspondre à un bouton de `index.html`).
- `displayInGrid: false` : la photo n'apparaît pas dans la grille mais reste dans le carrousel de son groupe.
- Chaque champ de `images` peut remplacer `theme`, `groupId` ou `displayInGrid` pour une seule photo.
- Une photo posée directement dans `img/` (sans dossier) est ajoutée seule, thème `mix`.

## Ajouter un événement d'aviron (`aviron.html`)

1. Crée `img/aviron_events/mon_evenement/`
2. Mets les photos dans des sous-dossiers par club : `tuc/`, `bac/`, `albi/`…
3. Ajoute `img/aviron_events/mon_evenement/metadata.json` :

```json
{
  "eventId": "challenge_villemur_2025",
  "eventName": "Challenge de la Saint-Michel à Villemur - 2025",
  "eventDescription": "Challenge organisé à l'occasion des fêtes de Villemur.",
  "photos": [
    { "filename": "tuc/double.jpeg", "description": "Équipage du TUC.", "groupId": "tuc" },
    { "filename": "bac/8xm.jpg", "description": "Équipage de Bressols.", "groupId": "bac" }
  ]
}
```

`filename` est le chemin **depuis le dossier de l'événement**. Les photos au même `groupId` forment un carrousel.

## Publier

### Méthode A : automatique (recommandée)
1. Ajoute tes photos et `metadata.json` dans `img/`, puis commit et push (ou glisse-dépose sur github.com).
2. L'action GitHub génère `data/` et `thumbs/` et les commite toute seule (1 à 2 minutes).
3. Avant ton prochain push depuis ton ordinateur : `git pull`.

Si l'action échoue sur le push : *Settings → Actions → General → Workflow permissions → Read and write permissions*.

### Méthode B : à la main
```bash
pip install pillow
python3 generate_data.py
```
Puis commite `data/`, `thumbs/` et `img/`. Le script affiche `[!] image manquante …` si un nom de fichier est faux.

## Activer GitHub Pages
*Settings → Pages → Deploy from a branch → `main` / `(root)`.*
Le site est disponible sur `https://<pseudo>.github.io/<depot>/` (ou `https://<pseudo>.github.io/` si le dépôt s'appelle `<pseudo>.github.io`).

## Conseils
- **Majuscules et minuscules** : `Photo.JPG` et `photo.jpg` sont deux fichiers différents sur GitHub.
- **Poids** : le carrousel charge l'original. Réduis tes photos à ~2000 px de large (≈ 500 Ko) avant l'import ; les miniatures sont créées pour toi.
- **Dossiers sans `metadata.json`** : ignorés.
- **Rien ne change après un push ?** Attends 1 minute, puis `Ctrl+F5`.
- **Tester en local** : `python3 -m http.server`, puis ouvre `http://localhost:8000` (l'ouverture directe du fichier ne marche pas à cause de `fetch`).
