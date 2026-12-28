"""Django settings, shared by development, the downloadable edition and the static export."""

import os
from pathlib import Path

from django.core.management.utils import get_random_secret_key

BASE_DIR = Path(__file__).resolve().parent.parent

# The launcher of the downloadable edition points this folder to the user's own data directory.
DATA_DIR = Path(os.environ.get("CALENDAR_DATA_DIR", BASE_DIR / "local-data"))
DATA_DIR.mkdir(parents=True, exist_ok=True)


def load_secret_key(key_file: Path) -> str:
    """Return the secret key of this installation, created on first launch."""
    if not key_file.exists():
        key_file.touch(mode=0o600)
        key_file.write_text(get_random_secret_key(), encoding="utf-8")
    return key_file.read_text(encoding="utf-8")


SECRET_KEY = load_secret_key(DATA_DIR / "secret-key.txt")
DEBUG = os.environ.get("CALENDAR_DEBUG") == "1"

# The server only answers to this computer: any other host name is refused.
ALLOWED_HOSTS = ["127.0.0.1", "localhost"]

INSTALLED_APPS = ["django.contrib.staticfiles", "advent"]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"

TEMPLATES = [{"BACKEND": "django.template.backends.django.DjangoTemplates", "APP_DIRS": True}]

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": DATA_DIR / "calendar.sqlite3",
    }
}

LANGUAGE_CODE = "fr-fr"
TIME_ZONE = "Europe/Paris"
USE_TZ = True

STATIC_URL = "static/"
WHITENOISE_USE_FINDERS = True

CSRF_COOKIE_SAMESITE = "Strict"
X_FRAME_OPTIONS = "DENY"
