"""Application declaration."""

from django.apps import AppConfig


class AdventConfig(AppConfig):
    """Educational advent calendar."""

    name = "advent"
    default_auto_field = "django.db.models.BigAutoField"
