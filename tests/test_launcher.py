"""Start of the downloadable edition."""

import os
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from django.test import LiveServerTestCase, SimpleTestCase

import launcher


class LibraryPathTest(SimpleTestCase):
    """The browser must not receive the libraries of the application."""

    def restore(self, environment):
        """Run the function as the packaged application would, and return the resulting variable."""
        with patch.dict(os.environ, environment, clear=True), patch.object(sys, "frozen", True, create=True):
            launcher.restore_library_path()
            return os.environ.get("LD_LIBRARY_PATH")

    def test_own_libraries_are_removed(self):
        """Nothing is left when the system had no such variable."""
        self.assertIsNone(self.restore({"LD_LIBRARY_PATH": "/application"}))

    def test_system_libraries_come_back(self):
        """The value of the system is restored."""
        self.assertEqual(
            self.restore({"LD_LIBRARY_PATH": "/application", "LD_LIBRARY_PATH_ORIG": "/system"}), "/system"
        )


class RunningAddressTest(LiveServerTestCase):
    """A second launch finds the application already running."""

    def find(self, content):
        """Look for the application from the content of the address file."""
        with TemporaryDirectory() as folder:
            address_file = Path(folder) / launcher.ADDRESS_FILE
            address_file.write_text(content, encoding="utf-8")
            return launcher.find_running_address(address_file)

    def test_running_application_is_found(self):
        """The recorded address answers."""
        self.assertEqual(self.find(f"{self.live_server_url}/"), f"{self.live_server_url}/")

    def test_closed_application_is_ignored(self):
        """An old, broken or missing address starts a new server."""
        for content in ("http://127.0.0.1:9/", "broken", ""):
            self.assertIsNone(self.find(content), content)
        self.assertIsNone(launcher.find_running_address(Path("missing") / launcher.ADDRESS_FILE))
