# Architecture

## L'idée principale

GitHub Pages sert des fichiers, il n'exécute pas Python. Le projet a donc **une seule interface et deux éditions**. Django produit les pages et les exercices ; seul l'endroit où les données sont enregistrées change.

```mermaid
flowchart TB
  subgraph Django
    Content["content<br/>exercices"] --> Pages["pages, gabarits"]
  end
  Pages -->|"export_site"| Web["Édition en ligne<br/>fichiers sur GitHub Pages"]
  Pages -->|"launcher + Waitress"| Local["Édition à télécharger<br/>serveur sur 127.0.0.1"]
  Web --> Interface["Interface JavaScript"]
  Local --> Interface
  Interface -->|"en ligne"| Browser[("localStorage")]
  Interface -->|"téléchargée : api/state"| Database[("SQLite")]
```

## Les dossiers

| Dossier                          | Rôle                                                                      |
| -------------------------------- | ------------------------------------------------------------------------- |
| `config/`                        | Réglages Django, communs aux deux éditions                                |
| `advent/content/`                | Exercices : générateurs (`maths`, `logic`) et textes rédigés (`data/`)    |
| `advent/management/commands/`    | `export_site`, qui écrit l'édition en ligne                               |
| `advent/static/js/core/`         | Logique pure, sans accès à la page : calendrier, niveau, cadeaux, données |
| `advent/static/js/film/`         | Dessins, musique, voix et enregistrement                                  |
| `advent/static/js/pages/`        | Un script par page                                                        |
| `advent/static/js/storage.js`    | Le seul fichier qui sait dans quelle édition il se trouve                 |
| `launcher.py`, `packaging/`      | Application à télécharger                                                 |
| `tests/`                         | Tests Python, `js/` (logique) et `functional/` (navigateur)               |

## Le trajet d'une case

```mermaid
sequenceDiagram
  actor E as Enfant
  participant P as calendar-page
  participant C as core/exercise
  participant V as exercise-view
  participant F as film-view
  participant S as storage
  E->>P: ouvre la case
  P->>C: adaptLevel, pickQuestions
  P->>S: garde les questions choisies
  P->>V: runExercise
  loop trois questions
    E->>V: répond
    V->>C: isRightAnswer
    V-->>E: indice ou explication
  end
  V-->>P: score
  P->>S: enregistre
  P->>F: showFilm
```

## Choix techniques à savoir expliquer

**Aucune donnée personnelle dans Python.** Les énoncés contiennent des repères, `{name}` et `{items}`. Le navigateur les remplace : le catalogue est identique pour tout le monde et peut être publié.

**Hasard reproductible.** Les générateurs reçoivent un `Random` initialisé avec la matière et le niveau. Deux lancements donnent les mêmes questions, donc les identifiants des progrès enregistrés restent valables.

**Alerte cadeau.** Le nom est réduit à ses mots utiles : sans accents, majuscules, pluriels ni mots de liaison. Deux mots longs qui diffèrent d'une lettre sont considérés comme égaux. La ressemblance est le coefficient de Dice, c'est-à-dire deux fois le nombre de mots communs divisé par le nombre total de mots. À 1, le cadeau est le même ; à partir de 0,6, il est ressemblant.

```mermaid
flowchart LR
  A["« echarpes laine »"] --> B["echarpe, laine"]
  C["« Une écharpe en laine »"] --> D["echarpe, laine"]
  B --> E{"2 × 2 / 4 = 1"}
  D --> E
  E --> F["« Vous avez déjà offert… en 2024 »"]
```

**Budget.** `budget.js` calcule tout à partir des cadeaux et des budgets enregistrés : aucun total n'est stocké, donc aucun ne peut devenir faux. La moyenne annuelle divise les prix connus par le nombre d'années qui en ont un, sans l'année en cours. Les sommes sont arrondies au centime.

**Films dessinés, pas filmés.** Une image est une fonction du temps : `drawFrame(context, timeline, time, look)`. On peut donc personnaliser chaque film, en tirer la vignette d'une case, et ne télécharger aucune vidéo. `films.json` décrit les scènes ; [`scene.js`](../advent/static/js/film/scene.js) les joue.

![Un film](screenshots/film-13.png)

**Thèmes.** `themes.js` en donne la liste. Les six univers réutilisent `films.json` : `drawShot` ajoute un décor (`landmarks.js`) et un compagnon (`companions.js`), habille le lutin (`costumes.js`) et change les ciels (`scenery.js`). `themes.css` habille les cases. La Nativité a ses propres films, `nativity.json`, et sa crèche, `crib.js`.

**Enregistrement vidéo.** Le `canvas` et la musique alimentent un `MediaRecorder`. Tout se passe sur l'appareil. Le format est MP4 si le navigateur sait l'écrire, sinon WebM.

**Enregistrement en cours.** Dans l'édition à télécharger, les demandes partent une par une vers le serveur local. Si la page est quittée avant la fin, le navigateur demande une confirmation.

**Pas de base de données en ligne : un choix.** Une base partagée demanderait un serveur, donc des comptes, un hébergement payant et la responsabilité de données d'enfants. Le projet s'en passe, au prix d'une limite : pas de synchronisation entre appareils. Une base **sans serveur** existe en revanche, et le projet en utilise une :

| Solution          | Serveur | Usage dans le projet                                                             |
| ----------------- | ------- | -------------------------------------------------------------------------------- |
| SQLite            | Non : un simple fichier | Édition à télécharger, avec l'ORM de Django                      |
| `localStorage`    | Non : dans le navigateur | Édition en ligne. Un seul petit document y suffit               |
| IndexedDB         | Non : dans le navigateur | Non retenue : utile pour de gros volumes ou des recherches      |
| PostgreSQL, MySQL | Oui     | Non retenue : ne servirait qu'à partager des données entre appareils              |

**Un document plutôt que des tables.** La base contient un seul document JSON par installation, le même que la sauvegarde téléchargeable. Une sauvegarde passe ainsi d'une édition à l'autre, et la logique n'est écrite qu'une fois, en JavaScript.

**Adresses relatives.** Les pages sont toutes au même niveau et n'utilisent que des adresses relatives. Le site fonctionne donc à la racine comme sous `/noel-en-famille/`.

**Réglages de confort.** Ils sont dans le profil de l'enfant (`comfort.js`). L'affichage suit des attributs sur `<html>`, comme `data-large-text` ; les films les reçoivent avec les goûts de l'enfant. Le mode calme dessine toujours le même instant du film : l'image est fixe, seuls les sous-titres avancent.

## Sécurité

| Risque                                            | Protection                                                                                      |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Texte saisi interprété comme du code              | Aucun `innerHTML` : les textes passent par `append` et `textContent`                            |
| Script ou service externe                         | Politique de contenu stricte : tout est interdit, sauf les fichiers du site                     |
| Sauvegarde modifiée                               | `cleanState` ne recopie que les champs connus, vérifiés et limités en taille                    |
| Autre site qui écrit dans l'édition locale        | Jeton anti-falsification de Django, cookie `SameSite=Strict`                                    |
| Autre appareil ou domaine détourné                | Serveur ouvert sur `127.0.0.1` seulement, `ALLOWED_HOSTS` limité                                |
| Clé secrète publiée                               | Créée au premier lancement, dans le dossier de données, jamais dans le dépôt                    |

Limite connue : le code des parents et le code de secours sont vérifiés dans le navigateur et enregistrés en clair, y compris dans les sauvegardes. Il évite les coups d'œil, il ne protège pas d'une personne déterminée.

## Tests

| Niveau                     | Ce qui est vérifié                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------- |
| `tests/test_content.py`    | Chaque question a une réponse atteignable ; les opérations sont recalculées                 |
| `tests/test_server.py`     | Pages, enregistrement, refus des documents et des requêtes suspectes                        |
| `tests/test_project.py`    | Site exporté complet, films complets, longueur des fonctions                                |
| `tests/js/`                | Calendrier, niveau, thèmes, alerte cadeau, budget, nettoyage des données, message du père Noël              |
| `tests/functional/`        | Vrais parcours dans Chromium, dans les deux éditions, jusqu'à la vidéo téléchargée          |

Pour utiliser un Chromium déjà installé : `CHROMIUM_PATH=/usr/bin/chromium python manage.py test`.

## Faire évoluer le projet

- **Une question** : l'ajouter à la fin d'une liste de `advent/content/data/`.
- **Un type de calcul** : écrire un générateur dans `maths.py`, puis l'ajouter à la fin de `MAKERS`. Les questions de ce niveau changent : à faire hors saison.
- **Un film** : modifier `films.json`. Les noms possibles sont dans `ACTORS`, `MOTIONS`, `BACKDROPS` et `MELODIES` ; un test signale les erreurs.
- **Un thème** : l'ajouter à `THEMES`, `scenery.js`, `costumes.js`, `landmarks.js`, `companions.js` et `themes.css`, sans reprendre de marque ; `themes.test.js` signale les oublis.
- **Un centre d'intérêt** : l'ajouter à `INTERESTS` (`exercise.js`), avec son dessin dans `emblems.js`.
- **Les captures** : exporter le site, le servir avec `python -m http.server`, puis lancer `python scripts/capture_screenshots.py <adresse>`.

## Publication

`ci.yml` lance toutes les vérifications. Sur `main`, il publie ensuite l'édition en ligne. Une étiquette `v1.0.0` construit les applications sur Windows, macOS et Linux, car PyInstaller ne produit que pour le système sur lequel il tourne. Chaque application est lancée et interrogée avant d'être publiée. Le bouton « Run workflow » fait le même essai sans rien publier.
