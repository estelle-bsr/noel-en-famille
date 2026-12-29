"""Entry point of the downloadable edition: starts the local server and opens the browser."""

import json
import os
import signal
import sys
import webbrowser
from pathlib import Path
from urllib.request import ProxyHandler, build_opener

APPLICATION_FOLDER = "noel-en-famille"
LOCAL_ADDRESS = "127.0.0.1"
ADDRESS_FILE = "address.txt"
ANSWER_DELAY = 2


def find_data_folder() -> Path:
    """Return the usual data folder of the operating system."""
    home = Path.home()
    if sys.platform == "win32":
        return Path(os.environ.get("LOCALAPPDATA", home / "AppData" / "Local")) / APPLICATION_FOLDER
    if sys.platform == "darwin":
        return home / "Library" / "Application Support" / APPLICATION_FOLDER
    return Path(os.environ.get("XDG_DATA_HOME", home / ".local" / "share")) / APPLICATION_FOLDER


def find_running_address(address_file: Path) -> str | None:
    """Return the address of the application if it is already running."""
    try:
        address = address_file.read_text(encoding="utf-8")
        # The local address must not go through the proxy of the computer.
        with build_opener(ProxyHandler({})).open(f"{address}api/state", timeout=ANSWER_DELAY) as response:
            return address if "state" in json.load(response) else None
    except (OSError, ValueError, TypeError):
        return None


def restore_library_path() -> None:
    """Give the system libraries back to the programs started from here, such as the browser.

    On Linux, PyInstaller points this variable to its own libraries, which may be older than those of the system.
    """
    system_path = os.environ.pop("LD_LIBRARY_PATH_ORIG", None)
    if system_path is not None:
        os.environ["LD_LIBRARY_PATH"] = system_path
    elif getattr(sys, "frozen", False):
        os.environ.pop("LD_LIBRARY_PATH", None)


def open_browser(address: str) -> None:
    """Open the application in the browser, unless a check asked not to."""
    print(f"Noël en famille est ouvert : {address}", flush=True)
    if os.environ.get("CALENDAR_NO_BROWSER") != "1":
        restore_library_path()
        webbrowser.open(address)


def main() -> None:
    """Prepare the database, start the server on a free port and open the home page."""
    os.environ.setdefault("CALENDAR_DATA_DIR", str(find_data_folder()))
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
    address_file = Path(os.environ["CALENDAR_DATA_DIR"]) / ADDRESS_FILE
    running_address = find_running_address(address_file)
    if running_address:
        open_browser(running_address)
        return

    # Django reads the environment when it is imported.
    from django.core.management import call_command
    from waitress.server import create_server

    from config.wsgi import application

    call_command("migrate", verbosity=0, interactive=False)
    server = create_server(application, host=LOCAL_ADDRESS, port=0)
    address = f"http://{LOCAL_ADDRESS}:{server.effective_port}/"
    address_file.write_text(address, encoding="utf-8")
    open_browser(address)
    print("Pour quitter, cliquez sur « Quitter l'application » à l'accueil, ou fermez cette fenêtre.", flush=True)
    # The quit button relies on this signal, which some systems ignore for programs without a window.
    signal.signal(signal.SIGINT, signal.default_int_handler)
    server.run()
    address_file.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
