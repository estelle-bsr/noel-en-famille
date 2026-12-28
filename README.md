<img src="advent/static/images/logo.svg" alt="Logo du calendrier : une porte ouverte sur une étoile dorée" width="96">

# Calendrier de l'Avent éducatif

[![Vérifications](../../actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml)

**▶ [Ouvrir le calendrier](https://estelle-bsr.github.io/calendrier-avent/)** · **[Voir la démonstration](https://estelle-bsr.github.io/calendrier-avent/?demo)** · **[Télécharger pour Windows, macOS ou Linux](../../releases/latest)**

**Un exercice par jour, un film de Noël à la clé.** Chaque exercice réussi rend une étincelle à l'étoile du village et ouvre un petit film animé. Le 24, le père Noël adresse à l'enfant un message personnalisé, que vous pouvez enregistrer en vidéo.

**Côté adultes, ne plus offrir deux fois la même chose et tenir son budget.** Vous notez les cadeaux offerts et reçus. L'application vous prévient : « Vous avez déjà offert « Une écharpe en laine » à Mamie en 2024 ». Elle calcule aussi vos moyennes et suit votre budget par personne.

Projet personnel de portfolio, réalisé par Estelle BOISSERIE en Python, Django et JavaScript. Distribué sous licence **PolyForm Noncommercial** (voir [Licence et mentions légales](#licence-et-mentions-légales)).

![Le calendrier](docs/screenshots/calendrier.png)

## Ce que fait l'application

| Partie                    | Contenu                                                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Exercices**             | 482 questions du CP au CM2 : mathématiques, français, logique, anglais, découverte du monde. Un indice, puis l'explication  |
| **Niveau adapté**         | Un sans-faute monte d'un niveau dans la matière, une difficulté le baisse, d'une classe au plus                             |
| **Films**                 | 23 épisodes d'une même histoire, avec le prénom, la couleur et les goûts de l'enfant                                        |
| **Huit thèmes**           | Noël classique, Nativité, pirates des glaces, petites créatures, royaume des neiges, chiots, super-héros, forêt enchantée |
| **Message du père Noël**  | Résultats, matière la plus brillante, réussite de l'année et mot de la famille, enregistrable en vidéo                      |
| **Mémoire des cadeaux**   | Alerte pendant la saisie, même si le cadeau est écrit autrement (« echarpes laine »)                                        |
| **Budget de Noël**        | Budget par personne et par année, moyennes passées, comparaison entre cadeaux offerts et reçus, alerte de dépassement |
| **Pour les parents**      | Bilan par matière et liste de courses, à lire ou à imprimer |
| **Confort**               | Lecture à voix haute, texte agrandi, mode calme, couleurs pour le daltonisme, niveau par matière                             |
| **Famille**               | Un calendrier par enfant, code des parents, sauvegarde à télécharger et à restaurer                                          |

| Exercice                                  | Message du père Noël                           | Alerte cadeau                                  |
| ----------------------------------------- | ---------------------------------------------- | ---------------------------------------------- |
| ![Exercice](docs/screenshots/exercice.png) | ![Père Noël](docs/screenshots/pere-noel.png)   | ![Alerte](docs/screenshots/alerte-cadeau.png)  |

| Royaume des neiges | Super-héros de l'hiver | La Nativité |
| ------------------ | ---------------------- | ----------- |
| ![Royaume des neiges](docs/screenshots/theme-kingdom.png) | ![Super-héros](docs/screenshots/theme-heroes.png) | ![Nativité](docs/screenshots/theme-nativity.png) |

![Tableau de bord des cadeaux](docs/screenshots/cadeaux.png)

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
python launcher.py                   # prépare la base et ouvre le calendrier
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

Les tests dans un navigateur demandent `playwright install chromium`, une seule fois.

## Documentation

| Pour…                                    | Document                                             |
| ---------------------------------------- | ---------------------------------------------------- |
| Utiliser le calendrier en famille        | [docs/GUIDE.md](docs/GUIDE.md)                       |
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
