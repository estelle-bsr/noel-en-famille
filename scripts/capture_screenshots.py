"""Take the screenshots of the documentation, from the demonstration of the exported site.

Usage: python scripts/capture_screenshots.py http://127.0.0.1:8000/
"""

import os
import sys
from pathlib import Path

from playwright.sync_api import Page, sync_playwright

SCREENSHOTS = Path(__file__).resolve().parent.parent / "docs" / "screenshots"
DESKTOP = {"width": 1180, "height": 860}
PHONE = {"width": 390, "height": 800}
FILM_DAYS = (8, 13)
THEMES = ("pirates", "creatures", "kingdom", "puppies", "heroes", "enchantedForest", "nativity")
FILM_SECONDS = 3
SPEECH_SECONDS = 14


def capture_calendar(page: Page, address: str) -> None:
    """Capture the welcome page, the board and an exercise."""
    page.goto(address)
    page.get_by_role("heading", name="Noël en famille").wait_for()
    page.screenshot(path=SCREENSHOTS / "accueil.png", full_page=True)
    page.goto(f"{address}calendrier.html?demo")
    page.locator(".door canvas").first.wait_for()
    page.screenshot(path=SCREENSHOTS / "calendrier.png", full_page=True)
    page.click('.door[data-day="24"]')
    page.locator(".question-prompt").wait_for()
    page.screenshot(path=SCREENSHOTS / "exercice.png")
    page.click("#door-close")


def capture_film(page: Page, day: int, seconds: float, name: str) -> None:
    """Capture the picture of a film after a few seconds."""
    page.click(f'.door[data-day="{day}"]')
    page.get_by_role("button", name="▶ Lire").click()
    page.wait_for_timeout(seconds * 1000)
    page.locator(".film canvas").screenshot(path=SCREENSHOTS / f"{name}.png")
    page.click("#door-close")


def finish_last_door(page: Page) -> None:
    """Mark the last door of the demonstration as finished."""
    page.evaluate("""() => {
      const state = JSON.parse(sessionStorage.getItem('advent-calendar-demo'))
      const doors = Object.values(state.children[0].seasons)[0]
      doors[24] = { questionIds: ['english-3-15', 'english-3-16', 'english-3-17'], finished: true, score: 3 }
      sessionStorage.setItem('advent-calendar-demo', JSON.stringify(state))
    }""")
    page.reload()
    page.locator('.door.finished[data-day="24"]').wait_for()


def capture_parent_pages(page: Page, address: str) -> None:
    """Capture the gift alert and the family page."""
    page.goto(f"{address}cadeaux.html")
    page.locator(".person-card").first.wait_for()
    page.screenshot(path=SCREENSHOTS / "cadeaux.png", full_page=True)
    page.click("#shopping-open")
    page.locator("#shopping-dialog").screenshot(path=SCREENSHOTS / "liste-courses.png")
    page.click("#shopping-close")
    page.get_by_role("button", name="Ajouter un cadeau pour Mamie").click()
    page.fill("#gift-label", "écharpe en laine")
    page.locator("#gift-alert p").wait_for()
    page.screenshot(path=SCREENSHOTS / "alerte-cadeau.png")
    page.goto(f"{address}famille.html")
    page.get_by_role("button", name="Modifier").click()
    page.screenshot(path=SCREENSHOTS / "famille.png", full_page=True)
    page.get_by_role("button", name="Voir le bilan").click()
    page.locator("#report-dialog").screenshot(path=SCREENSHOTS / "bilan.png")
    page.click("#report-close")
    page.locator("#backup details").first.click()
    page.locator("#backup").screenshot(path=SCREENSHOTS / "sauvegarde.png")
    page.fill("#settings-code", "4821")
    page.click("#settings-form button")
    page.locator("#settings-recovery").wait_for()
    page.goto(f"{address}cadeaux.html")
    page.click("#parent-gate summary")
    page.screenshot(path=SCREENSHOTS / "code-oublie.png")


def capture_comfort(page: Page, address: str) -> None:
    """Capture an exercise with large text and colours for colour blindness."""
    page.goto(f"{address}calendrier.html?demo")
    page.locator(".door canvas").first.wait_for()
    page.evaluate("""() => {
      const state = JSON.parse(sessionStorage.getItem('advent-calendar-demo'))
      Object.assign(state.children[0].comfort, { largeText: true, colorBlind: true, calm: true })
      const doors = Object.values(state.children[0].seasons)[0]
      doors[24] = { questionIds: ['english-3-0'], finished: false, score: 0 }
      sessionStorage.setItem('advent-calendar-demo', JSON.stringify(state))
    }""")
    page.reload()
    page.click('.door[data-day="24"]')
    page.locator(".options button").first.click()
    page.screenshot(path=SCREENSHOTS / "confort.png")


def capture_themes(page: Page, address: str) -> None:
    """Capture the preview of each theme, then the crib on the board."""
    page.goto(f"{address}famille.html?demo")
    page.get_by_role("button", name="Modifier").click()
    for theme in THEMES:
        page.select_option("#child-theme", theme)
        page.locator("#theme-preview").screenshot(path=SCREENSHOTS / f"theme-{theme}.png")
    page.click("#child-form button.primary")
    page.get_by_text("Le calendrier de Camille est prêt.").wait_for()
    page.goto(f"{address}calendrier.html")
    page.locator(".door canvas").first.wait_for()
    page.screenshot(path=SCREENSHOTS / "creche.png", full_page=True)


def main(address: str) -> None:
    """Take every screenshot, in light theme, dark theme and on a phone."""
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        page = browser.new_context(viewport=DESKTOP, color_scheme="light").new_page()
        capture_calendar(page, address)
        for day in FILM_DAYS:
            capture_film(page, day, FILM_SECONDS, f"film-{day}")
        finish_last_door(page)
        capture_film(page, 24, SPEECH_SECONDS, "pere-noel")
        capture_parent_pages(page, address)
        capture_comfort(browser.new_context(viewport=DESKTOP, color_scheme="light").new_page(), address)
        capture_themes(browser.new_context(viewport=DESKTOP, color_scheme="light").new_page(), address)
        for name, options in (
            ("theme-sombre", {"viewport": DESKTOP, "color_scheme": "dark"}),
            ("telephone", {"viewport": PHONE, "color_scheme": "light"}),
        ):
            page = browser.new_context(**options).new_page()
            page.goto(f"{address}calendrier.html?demo")
            page.locator(".door canvas").first.wait_for()
            page.screenshot(path=SCREENSHOTS / f"{name}.png")
        browser.close()


if __name__ == "__main__":
    main(sys.argv[1])
