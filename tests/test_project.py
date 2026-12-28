"""Rules of the repository: static export, films and length of the functions."""

import ast
import json
import re
from pathlib import Path
from tempfile import TemporaryDirectory

from django.conf import settings
from django.core.management import call_command
from django.test import SimpleTestCase

from advent.pages import PAGES

LONGEST_FUNCTION = 40
STATIC_FOLDER = settings.BASE_DIR / "advent" / "static"


class ExportTest(SimpleTestCase):
    """The web edition is complete and works under any address."""

    def test_exported_site_is_complete(self):
        """Every address used by the pages is relative and points to an exported file."""
        with TemporaryDirectory() as folder:
            call_command("export_site", folder, verbosity=0, stdout=(Path(folder) / "log.txt").open("w"))
            for page in PAGES:
                html = (Path(folder) / page.file_name).read_text(encoding="utf-8")
                self.assertIn('data-edition="web"', html)
                for address in re.findall(r'(?:href|src)="([^"#?]+)', html):
                    if not address.startswith("https://"):
                        self.assertTrue((Path(folder) / address).is_file(), address)
            self.assertTrue((Path(folder) / "data" / "exercises.json").is_file())


class FilmsTest(SimpleTestCase):
    """The films files cover every day of both stories."""

    def test_every_day_has_a_complete_film(self):
        """The 24th film of the classic story is personalised in JavaScript; the Nativity has 24 films."""
        for file_name, film_count in (("films.json", 23), ("nativity.json", 24)):
            films = json.loads((STATIC_FOLDER / "data" / file_name).read_text(encoding="utf-8"))
            self.assertEqual(list(films), [str(day) for day in range(1, film_count + 1)])
            self.check_films(films)

    def check_films(self, films):
        """Check the title, tune, backdrop, actors and subtitles of each film."""
        for film in films.values():
            self.assertTrue(film["title"] and film["melody"])
            for shot in film["shots"]:
                self.assertTrue(shot["backdrop"] and shot["actors"] and shot["captions"])


class FunctionLengthTest(SimpleTestCase):
    """No Python function is longer than 40 lines, like in JavaScript (checked by oxlint)."""

    def test_functions_are_short(self):
        """Measure every function of the project."""
        folders = ("advent", "config", "scripts", "tests")
        files = [file for folder in folders for file in (settings.BASE_DIR / folder).rglob("*.py")]
        for file in (*files, settings.BASE_DIR / "launcher.py"):
            for node in ast.walk(ast.parse(file.read_text(encoding="utf-8"))):
                if isinstance(node, ast.FunctionDef):
                    length = node.end_lineno - node.lineno + 1
                    self.assertLessEqual(length, LONGEST_FUNCTION, f"{file}: {node.name}")
