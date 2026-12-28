"""Command that writes the static site published on GitHub Pages."""

import json
import shutil
from pathlib import Path

from django.contrib.staticfiles.finders import get_finders
from django.core.management.base import BaseCommand, CommandParser

from advent.content.catalog import build_catalog
from advent.pages import PAGES, WEB_EDITION, render_page


class Command(BaseCommand):
    """Write the web edition as plain files, which need no Python server."""

    help = "Export the web edition as a static site."

    def add_arguments(self, parser: CommandParser) -> None:
        """Declare the destination folder."""
        parser.add_argument("destination", type=Path, help="new or empty folder")

    def handle(self, *args, destination: Path, **options) -> None:
        """Write the pages, the exercises and the static files."""
        for page in PAGES:
            self.write(destination / page.file_name, render_page(page, WEB_EDITION))
        catalog = json.dumps(build_catalog(), ensure_ascii=False)
        self.write(destination / "data" / "exercises.json", catalog)
        self.copy_static_files(destination / "static")
        self.stdout.write(self.style.SUCCESS(f"Site exported to {destination}"))

    @staticmethod
    def write(file: Path, text: str) -> None:
        """Write a text file and create its folder if needed."""
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(text, encoding="utf-8")

    @staticmethod
    def copy_static_files(destination: Path) -> None:
        """Copy the styles, scripts, fonts and images."""
        for finder in get_finders():
            for relative_path, storage in finder.list([]):
                target = destination / relative_path
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(storage.path(relative_path), target)
