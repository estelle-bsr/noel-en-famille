"""Pages of the site, rendered the same way by the local server and by the static export."""

from dataclasses import dataclass

from django.template.loader import render_to_string

LOCAL_EDITION = "local"
WEB_EDITION = "web"


@dataclass(frozen=True)
class Page:
    """One HTML page: its template, the file name used as address, and its title."""

    template: str
    file_name: str
    title: str


PAGES = (
    Page("home", "index.html", "Accueil"),
    Page("calendar", "calendrier.html", "Calendrier"),
    Page("gifts", "cadeaux.html", "Cadeaux"),
    Page("family", "famille.html", "Famille"),
    Page("legal", "informations-legales.html", "Informations légales"),
)


def render_page(page: Page, edition: str) -> str:
    """Return the HTML of a page for the given edition."""
    context = {"page": page, "pages": PAGES, "edition": edition}
    return render_to_string(f"advent/{page.template}.html", context)
