<img src="advent/static/images/logo.svg" alt="Logo de Noël en famille : une porte ouverte sur une étoile dorée" width="96">

# Noël en famille

[![Vérifications](../../actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml)

**▶ [Ouvrir l'application](https://estelle-bsr.github.io/noel-en-famille/)** · **[Essayer avec une famille d'exemple](https://estelle-bsr.github.io/noel-en-famille/?demo)** · **[Télécharger pour Windows, macOS ou Linux](../../releases/latest)**

**Des surprises pour les enfants, un Noël bien organisé pour les adultes.** Une seule application réunit un calendrier de l'Avent éducatif et un carnet de cadeaux avec budget.

| 🎄 Pour les enfants : le calendrier | 🎁 Pour les adultes : les cadeaux et le budget |
| --- | --- |
| ![Le calendrier](docs/screenshots/calendrier.png) | ![Le tableau de bord des cadeaux](docs/screenshots/cadeaux.png) |
| Un exercice par jour ouvre un petit film de Noël. Le 24, le père Noël adresse à l'enfant un message personnalisé. | « Vous avez déjà offert « Une écharpe en laine » à Mamie en 2024. » Plus de cadeau en double, et un budget suivi par personne. |

Projet personnel de portfolio, réalisé par Estelle BOISSERIE en Python, Django et JavaScript. Distribué sous licence **PolyForm Noncommercial** (voir [Licence et mentions légales](#licence-et-mentions-légales)).

## Pour les enfants : le calendrier de l'Avent

| Partie | Contenu |
| --- | --- |
| **Exercices**             | 482 questions du CP au CM2 : mathématiques, français, logique, anglais, découverte du monde. Un indice, puis l'explication  |
| **Niveau adapté**         | Un sans-faute monte d'un niveau dans la matière, une difficulté le baisse, d'une classe au plus                             |
| **Films**                 | 23 épisodes d'une même histoire, avec le prénom, la couleur et les goûts de l'enfant                                        |
| **Huit thèmes**           | Noël classique, Nativité, pirates des glaces, petites créatures, royaume des neiges, chiots, super-héros, forêt enchantée |
| **Message du père Noël**  | Résultats, matière la plus brillante, réussite de l'année et mot de la famille, enregistrable en vidéo                      |
| **Confort**               | Lecture à voix haute, texte agrandi, mode calme, couleurs pour le daltonisme, niveau par matière                             |

| Exercice | Message du père Noël |
| --- | --- |
| ![Exercice](docs/screenshots/exercice.png) | ![Père Noël](docs/screenshots/pere-noel.png) |
| **Thème « Royaume des neiges »** | **Thème « La Nativité »** |
| ![Royaume des neiges](docs/screenshots/theme-kingdom.png) | ![Nativité](docs/screenshots/theme-nativity.png) |

## Pour les adultes : les cadeaux et le budget

| Partie | Contenu |
| --- | --- |
| **Mémoire des cadeaux**   | Alerte pendant la saisie, même si le cadeau est écrit autrement (« echarpes laine »)                                        |
| **Tableau de bord** | Une carte par personne : « À trouver », « Idée » ou « Prêt », avec les cadeaux offerts et reçus |
| **Budget de Noël**        | Budget par personne et par année, moyennes passées, comparaison entre cadeaux offerts et reçus, alerte de dépassement |
| **Liste de courses** | Idées de l'année et prix, à lire en magasin ou à imprimer |
| **Suivi de l'enfant** | Bilan par matière, code des parents, un calendrier par enfant |

| Alerte cadeau | Liste de courses | Bilan par matière |
| --- | --- | --- |
| ![Alerte](docs/screenshots/alerte-cadeau.png) | ![Liste de courses](docs/screenshots/liste-courses.png) | ![Bilan](docs/screenshots/bilan.png) |

## Deux éditions, une seule interface

|                          | En ligne (GitHub Pages)             | À télécharger                              |
| ------------------------ | ----------------------------------- | ------------------------------------------ |
| Installation             | Aucune                              | Un fichier à décompresser, Python inclus   |
| Où sont vos données      | Dans votre navigateur               | Dans une base SQLite, sur votre ordinateur |
| Fonctionne sans Internet | Non                                 | Oui                                        |

GitHub Pages n'exécute pas de Python : Django y sert à produire le site. Dans l'édition à télécharger, il fait aussi fonctionner le serveur et la base de données. Le détail est dans [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Lancer le projet depuis le code

**Prérequis** : [Python](https://www.python.org) 3.12 ou plus récent. [Node.js](https://nodejs.org) 24 est utile seulement pour les vérifications du JavaScript.

```bash
python -m venv .venv
source .venv/bin/activate            # sous Windows : .venv\Scripts\activate
pip install -r requirements-dev.txt
python launcher.py                   # prépare la base et ouvre l'application
```

| Commande                          | Effet                                                                       |
| --------------------------------- | --------------------------------------------------------------------------- |
| `python launcher.py`              | Lance l'édition à télécharger, avec les données de votre compte             |
| `python manage.py migrate`        | Prépare la base de développement, dans `local-data/`                        |
| `python manage.py runserver`      | Lance le serveur de développement                                           |
| `python manage.py test`           | Tests unitaires et tests dans un navigateur                                 |
| `python manage.py export_site site` | Produit le site statique dans `site/`                                     |
| `npm install && npm run check`    | Mise en forme, analyse et tests du JavaScript                               |
| `packaging/package.sh`            | Crée l'application du système courant, dans `dist/`                         |
| `packaging/check.sh` | Lance l'application créée et vérifie qu'elle répond |

Les tests dans un navigateur demandent `playwright install chromium`, une seule fois.

## Documentation

| Pour…                                    | Document                                             |
| ---------------------------------------- | ---------------------------------------------------- |
| Utiliser l'application en famille        | [docs/GUIDE.md](docs/GUIDE.md)                       |
| Comprendre l'identité visuelle           | [docs/CHARTE-GRAPHIQUE.md](docs/CHARTE-GRAPHIQUE.md) |
| Connaître le cadre juridique             | [docs/LEGAL.md](docs/LEGAL.md)                       |
| Reprendre ou faire évoluer le code       | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)         |
| Contribuer en respectant les règles      | [CONTRIBUTING.md](CONTRIBUTING.md)                   |
| Voir toutes les sources et bibliothèques | [CREDITS.md](CREDITS.md)                             |

## Technologies

Python, Django 6.1, SQLite, Waitress et WhiteNoise ; HTML, CSS et JavaScript sans bibliothèque (Canvas, Web Audio, MediaRecorder). La qualité est vérifiée par des tests unitaires, des tests dans un vrai navigateur (Playwright), Ruff, oxlint, Prettier et pip-audit.

## Licence et mentions légales

© 2026 Estelle BOISSERIE. Distribué sous licence [PolyForm Noncommercial 1.0.0](LICENSE) :

- ✅ utiliser, télécharger, étudier et modifier le code pour un usage **personnel, pédagogique ou de recherche** ;
- ✅ **recrutement** : toute entreprise peut installer l'application et lire le code pour évaluer une candidature d'Estelle BOISSERIE ;
- ❌ **tout autre usage commercial est interdit** sans accord écrit d'Estelle BOISSERIE ;
- 📌 toute copie doit conserver la mention de copyright et la licence : personne ne peut présenter le projet comme le sien.

Données personnelles : **aucune n'est collectée par l'éditeur**. Détails dans [docs/LEGAL.md](docs/LEGAL.md), aussi résumés dans l'application (lien « Informations légales » en bas de page). Les composants tiers restent la propriété de leurs auteurs : [CREDITS.md](CREDITS.md).
