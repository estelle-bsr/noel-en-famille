# Contribuer

Règles que chaque modification doit respecter. Une partie est vérifiée automatiquement.

## Avant de commencer

- Lire [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) et [docs/CHARTE-GRAPHIQUE.md](docs/CHARTE-GRAPHIQUE.md).
- Le projet est sous licence [PolyForm Noncommercial 1.0.0](LICENSE) : les contributions sont acceptées aux mêmes conditions.

## Langue

Le texte affiché s'adresse à la personne en la **vouvoyant**. Une exception : dans les films, le père Noël et ses amis **tutoient** l'enfant.

| Quoi                                                            | Langue   |
| --------------------------------------------------------------- | -------- |
| Documentation, messages de commit, texte affiché à l'écran      | Français |
| Code : noms de variables et de fonctions, commentaires          | Anglais  |

## Code

| Règle                                                                                       | Vérifiée par               |
| ------------------------------------------------------------------------------------------- | -------------------------- |
| Un langage par fichier : aucun style ni script dans le HTML                                 | Django (`PagesTest`)       |
| JavaScript : un commentaire avant chaque fonction (rôle, `@param`, `@returns`)              | oxlint, relecture          |
| Python : une docstring par module, classe et fonction                                       | Ruff                       |
| Aucune fonction de plus de 40 lignes                                                        | oxlint, `FunctionLengthTest` |
| Noms entiers et explicites, valeurs importantes dans des constantes nommées                 | relecture                  |
| Ni import, ni variable inutilisés                                                           | Ruff, oxlint               |
| Pas de commentaires superflus : expliquer le _pourquoi_                                     | relecture                  |
| La logique vit dans `js/core`, sans accès à la page, avec des tests unitaires               | relecture, tests           |

## Styles

- Les couleurs se définissent dans `tokens.css`, pour les deux thèmes. Celles des films sont dans `palette.js` et, par thème, dans `scenery.js` ; celles du tableau de chaque thème, dans `themes.css`.
- Chaque feuille est organisée en sections (`/* ========== Section ========== */`).

## Contenus

- Une question a toujours un indice et une explication. Le fait énoncé doit être vérifié.
- Ajouter une question **à la fin** d'une liste : sa position sert d'identifiant dans les progrès enregistrés.
- Aucun texte, dessin, personnage ou air protégé. Une musique doit être dans le domaine public, arrangement compris.

## Juridique et vie privée

- Aucune donnée ne quitte l'appareil : pas de service externe, pas de police ni de script distant.
- Chaque nouveau composant doit avoir une licence compatible et être ajouté à [CREDITS.md](CREDITS.md). S'il est inclus dans l'application, ajouter sa licence à [THIRD_PARTY_NOTICES.txt](advent/static/licenses/THIRD_PARTY_NOTICES.txt).

## Vérifications

Les mêmes contrôles tournent sur GitHub à chaque push et à chaque pull request (`.github/workflows/ci.yml`).

```bash
npm run check                                 # mise en forme, analyse et tests du JavaScript
ruff check . && ruff format --check .         # règles du code Python
python manage.py test                         # tests unitaires et dans un navigateur
pip-audit -r requirements.txt && npm audit    # vulnérabilités connues
```
