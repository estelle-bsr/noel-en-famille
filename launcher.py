"""Entry point of the downloadable edition: starts the local server and opens the browser."""

import os
import sys
import webbrowser
from pathlib import Path

APPLICATION_FOLDER = "noel-en-famille"
LOCAL_ADDRESS = "127.0.0.1"


def find_data_folder() -> Path:
    """Return the usual data folder of the operating system."""
    home = Path.home()
    if sys.platform == "win32":
        return Path(os.environ.get("LOCALAPPDATA", home / "AppData" / "Local")) / APPLICATION_FOLDER
    if sys.platform == "darwin":
        return home / "Library" / "Application Support" / APPLICATION_FOLDER
    return Path(os.environ.get("XDG_DATA_HOME", home / ".local" / "share")) / APPLICATION_FOLDER


def main() -> None:
    """Prepare the database, start the server on a free port and open the home page."""
    os.environ.setdefault("CALENDAR_DATA_DIR", str(find_data_folder()))
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

    # Django reads the environment when it is imported.
    from django.core.management import call_command
    from waitress.server import create_server

    from config.wsgi import application

    call_command("migrate", verbosity=0, interactive=False)
    server = create_server(application, host=LOCAL_ADDRESS, port=0)
    address = f"http://{LOCAL_ADDRESS}:{server.effective_port}/"
    print(f"Noël en famille est ouvert : {address}\nPour quitter, fermez cette fenêtre.", flush=True)
    if os.environ.get("CALENDAR_NO_BROWSER") != "1":
        webbrowser.open(address)
    server.run()


if __name__ == "__main__":
    main()
