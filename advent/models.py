"""Database model of the downloadable edition."""

from django.db import models


class FamilyState(models.Model):
    """Everything the family entered, as the JSON document that the backup button also exports.

    One installation serves one family, so the table holds a single row.
    """

    SINGLE_ROW_ID = 1

    document = models.JSONField()
    updated_at = models.DateTimeField(auto_now=True)

    @classmethod
    def load(cls) -> dict | None:
        """Return the saved document, or None on first launch."""
        return cls.objects.filter(pk=cls.SINGLE_ROW_ID).values_list("document", flat=True).first()

    @classmethod
    def replace(cls, document: dict) -> None:
        """Save the document in place of the previous one."""
        cls.objects.update_or_create(pk=cls.SINGLE_ROW_ID, defaults={"document": document})

    @classmethod
    def erase(cls) -> None:
        """Delete everything the family entered."""
        cls.objects.all().delete()
