# Charte graphique

Identité visuelle du **Calendrier de l'Avent**, déclinée de la charte **Midnight Raspberry & Gold**, en thème clair et sombre selon le réglage du système. Les couleurs de l'interface sont définies une fois, dans [`tokens.css`](../advent/static/css/tokens.css). Celles des films sont dans [`palette.js`](../advent/static/js/film/palette.js).

| Thème clair                               | Thème sombre                              | Téléphone                              |
| ----------------------------------------- | ----------------------------------------- | -------------------------------------- |
| ![Clair](screenshots/calendrier.png)      | ![Sombre](screenshots/theme-sombre.png)   | ![Téléphone](screenshots/telephone.png) |

## Couleurs

| Jeton             | Clair                | Sombre                       | Usage                         |
| ----------------- | -------------------- | ---------------------------- | ----------------------------- |
| `--bg`            | `#fafafa`            | `#121212`                    | Fond de la page               |
| `--surface`       | `#ffffff`            | `#1b1b1b`                    | Panneaux, boutons             |
| `--sunken`        | `#f4f1f2`            | `#242424`                    | Zones en creux                |
| `--text`          | `#1a1a1a`            | `#efefef`                    | Texte courant                 |
| `--muted`         | `#5f5f5f`            | `#a8a8a8`                    | Aide, mentions secondaires    |
| `--accent`        | `#c22a50` (framboise) | `#ef7f9f` (framboise claire) | Liens, élément actif          |
| `--accent-strong` | `#c22a50` (framboise) | `#862b59` (prune)            | Bouton principal              |
| `--gold-line`     | `#f3e5ab` (or)       | `#5a5030`                    | Filets                        |
| `--warn`          | `#8a4207`            | `#f5b754`                    | Alerte cadeau, indices        |
| `--success`       | `#04724d`            | `#4ade9c`                    | Bonne réponse                 |

Le tableau des cases garde un ciel de nuit dans les deux thèmes : c'est le décor de l'histoire. `--child-color` contient la couleur choisie par l'enfant : framboise, sapin, ciel, violet ou orange.

## Thèmes

| Thème              | Tableau, de haut en bas | Forme des cases      | Compagnon            |
| ------------------ | ----------------------- | -------------------- | -------------------- |
| Classique          | nuit → prune            | Rectangle arrondi    | Aucun                |
| Nativité           | `#0b1035` → `#7a5a3c`   | Arche                | Crèche à compléter   |
| Pirates des glaces | `#06222f` → `#1f6f78`   | Bord en tirets       | Perroquet            |
| Petites créatures  | `#1b1445` → `#4b7f6b`   | Très arrondie        | Créature à feuilles  |
| Royaume des neiges | `#1a1d52` → `#7072ba`   | Porte de château     | Petit dragon         |
| Chiots de Noël     | `#2a1a2e` → `#8f4630`   | Bord en pointillés   | Chiot                |
| Super-héros        | `#0f0a33` → `#6a2a8c`   | Deux coins coupés    | Hérisson masqué      |
| Forêt enchantée    | `#0c2420` → `#3f6b4a`   | Feuille              | Hérisson             |

Couleurs dans [`themes.css`](../advent/static/css/themes.css) et [`scenery.js`](../advent/static/js/film/scenery.js). Un thème ne reprend jamais un personnage, un logo ou un costume existant.

## Typographie

| Police     | Usage                                      |
| ---------- | ------------------------------------------ |
| **Outfit** | Titres, numéros des cases, sous-titres     |
| **Inter**  | Texte courant (16 px)                      |

Les deux sont hébergées avec l'application.

## Logo

<img src="../advent/static/images/logo.svg" alt="Logo du calendrier" width="96">

Dessin original : une case ouverte, d'où sort une étincelle dorée, sur le dégradé prune → framboise.

| Fichier                                                         | Usage                                                                     |
| --------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [`advent/static/images/logo.svg`](../advent/static/images/logo.svg) | Original                                                              |
| [`packaging/icon.png`](../packaging/icon.png), `icon.ico`, `icon.icns`       | Icônes des applications                                                   |
| [`advent/static/images/social-preview.png`](../advent/static/images/social-preview.png)                 | Aperçu des liens (1280 × 640). Pour le dépôt, à choisir dans les réglages GitHub  |

## Films

- Formes simples et arrondies, sans contour, sur une scène de 1280 × 720.
- Un personnage a deux yeux noirs qui clignent, et porte si possible la couleur de l'enfant.
- Le texte est toujours écrit à l'écran, assez longtemps pour une lecture débutante.

![Un film](screenshots/film-8.png)

## Accessibilité

- Navigation au clavier, contour visible sur l'élément actif, boutons d'au moins 36 px de haut.
- L'état d'une case est annoncé aux lecteurs d'écran, et l'histoire de chaque film existe en texte.
- Une réponse a toujours un signe et un texte (✓, ✗, ➜), et une case à ouvrir porte le mot « Ouvrir » : la couleur n'est jamais seule.
- Le mode daltonien remplace le couple vert et rouge par le bleu et l'orange (`[data-color-blind]` dans `tokens.css`).
- Le mode « texte agrandi » augmente la taille de 25 %, l'espacement et la hauteur des boutons.
- Les animations de l'interface s'arrêtent si le système demande de les réduire ; un film ne démarre jamais seul.
