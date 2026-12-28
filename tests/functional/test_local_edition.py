"""Journeys in a real browser, with the local server."""

from datetime import datetime

from django.contrib.staticfiles.testing import StaticLiveServerTestCase

from advent.content.catalog import build_catalog
from advent.models import FamilyState
from tests.functional.browser import BrowserMixin


class LocalEditionTest(BrowserMixin, StaticLiveServerTestCase):
    """Data goes to the database of the computer."""

    @property
    def address(self):
        """Address of the test server."""
        return self.live_server_url

    def test_child_solves_a_door_and_sees_the_film(self):
        """Three right answers open the film, and the progress is kept."""
        self.create_child()
        self.page.goto(f"{self.address}/calendrier.html")
        self.page.locator(".door.available").first.wait_for()
        self.assertEqual(self.page.locator(".door.available").count(), 5)
        self.page.click('.door[data-day="1"]')
        catalog = [question for bank in build_catalog()["questions"]["maths"].values() for question in bank]
        for _ in range(3):
            self.answer_question(catalog)
        self.page.locator(".film canvas").wait_for()
        self.page.click("#door-close")
        self.reload_once_saved()
        self.page.locator('.door.finished[data-day="1"]').wait_for()
        season = FamilyState.load()["children"][0]["seasons"]["2026"]
        self.assertEqual((season["1"]["finished"], season["1"]["score"]), (True, 3))

    def test_mistake_gives_a_hint_then_the_answer(self):
        """A child is never stuck on a question."""
        self.create_child()
        self.page.goto(f"{self.address}/calendrier.html")
        self.page.click('.door[data-day="1"]')
        for _ in range(2):
            self.page.fill(".answer-form input", "9999")
            self.page.get_by_role("button", name="Valider").click()
        self.page.get_by_text("Voici la réponse").wait_for()
        self.page.get_by_role("button", name="Continuer").click()
        self.page.get_by_text("Question 2 sur 3").wait_for()

    def test_gift_already_offered_raises_the_alert(self):
        """The alert appears while typing, and disappears for someone else."""
        self.page.goto(f"{self.address}/cadeaux.html")
        self.record_gift("offered", "Mamie", "Une écharpe en laine", "2024")
        self.reload_once_saved()
        self.page.get_by_role("button", name="Ajouter un cadeau pour Mamie").click()
        self.assertEqual(self.page.input_value("#gift-person"), "Mamie")
        self.page.fill("#gift-label", "echarpe laine")
        alert = self.page.locator("#gift-alert")
        alert.get_by_text("Vous avez déjà offert « Une écharpe en laine » à Mamie en 2024.").wait_for()
        self.page.fill("#gift-person", "Papi")
        alert.wait_for(state="hidden")

    def test_budget_follows_the_gifts(self):
        """The average becomes the budget in one click, which then warns before an overrun."""
        self.page.goto(f"{self.address}/cadeaux.html")
        self.record_gift("offered", "Mamie", "Une écharpe", "2024", "30")
        self.record_gift("offered", "Mamie", "Une boîte de thés", "2025", "40")
        self.record_gift("received", "Mamie", "Un plaid", "2025", "20")
        self.page.get_by_role("button", name="votre moyenne").click()
        self.assertEqual(self.page.input_value("#budget-person-0"), "35")
        self.page.fill("#budget-total", "50")
        self.page.keyboard.press("Tab")
        self.page.locator("#summary-remaining").get_by_text("Reste 50 €").wait_for()
        self.reload_once_saved()
        self.record_gift("offered", "Mamie", "Un vase", price="20")
        self.page.locator(".person-card").get_by_text("Reste 15 €").wait_for()
        self.page.locator("#summary-remaining").get_by_text("Reste 30 €").wait_for()
        self.page.get_by_role("button", name="Ajouter un cadeau pour Mamie").click()
        self.page.fill("#gift-label", "Un livre")
        self.page.fill("#gift-price", "25")
        self.page.locator("#gift-alert").get_by_text("vous dépassez de 10 € votre budget pour Mamie").wait_for()

    def test_page_is_not_left_during_a_save(self):
        """The browser warns while a save is in progress, and nothing typed before it ends is lost."""
        self.page.goto(f"{self.address}/cadeaux.html")
        requests = []
        self.page.route("**/api/state", requests.append, times=1)
        with self.page.expect_request("**/api/state"):
            self.record_gift("idea", "Papi", "Un vase")
        self.record_gift("idea", "Papi", "Des gants")
        self.assertFalse(self.can_leave())
        requests[0].continue_()
        self.reload_once_saved()
        self.page.locator(".gift-line").get_by_text("Des gants").wait_for()
        self.assertEqual(self.page.locator(".gift-line").count(), 2)

    def test_gift_goes_from_idea_to_offered_then_away(self):
        """The card follows the gift, which is opened by a click on its name."""
        self.page.goto(f"{self.address}/cadeaux.html")
        self.record_gift("idea", "Papi", "Un vase")
        self.page.get_by_role("button", name="C’est offert").click()
        self.page.locator(".badge.ready").wait_for()
        self.page.locator(".gift-line").click()
        self.page.fill("#gift-price", "19.90")
        self.page.click("#gift-submit")
        self.page.locator(".gift-line").get_by_text("19,90 €").wait_for()
        self.page.locator(".gift-line").click()
        for _ in range(2):
            self.page.click("#gift-remove")
        self.page.get_by_role("heading", name="Qui gâtez-vous cette année ?").wait_for()

    def test_several_gifts_can_be_typed_in_a_row(self):
        """The window stays open and keeps the person; the search opens the past years."""
        self.page.goto(f"{self.address}/cadeaux.html")
        self.page.click("#gift-add")
        self.page.check("#gift-form [value=offered]")
        self.page.fill("#gift-person", "Papi")
        self.page.fill("#gift-year", "2023")
        for label in ("Un livre", "Des gants"):
            self.page.fill("#gift-label", label)
            self.page.click("#gift-next")
            self.assertEqual(self.page.input_value("#gift-label"), "")
        self.page.click("#gift-close")
        self.page.fill("#gift-search", "gant")
        self.page.locator(".gift-line").get_by_text("Des gants").wait_for()

    def test_person_is_renamed_or_merged(self):
        """A typing mistake is fixed once for all the gifts, and the merge is announced."""
        self.page.goto(f"{self.address}/cadeaux.html")
        self.record_gift("offered", "Mami", "Un vase")
        self.record_gift("offered", "Mamie", "Un livre")
        self.page.get_by_role("button", name="Renommer Mami", exact=True).click()
        self.page.fill("#person-name", "Mamie")
        self.page.get_by_text("Cette personne a déjà une carte.").wait_for()
        self.page.click("#person-submit")
        self.page.locator("#person-dialog").wait_for(state="hidden")
        self.reload_once_saved()
        self.page.locator(".person-card").first.wait_for()
        self.assertEqual(self.page.locator(".person-card h3").all_inner_texts(), ["Mamie"])
        self.assertEqual(self.page.locator(".gift-line").count(), 2)

    def test_idea_is_kept_for_the_next_christmas(self):
        """The button appears once Christmas is over, and the idea moves to the next year."""
        self.page.goto(f"{self.address}/cadeaux.html")
        self.record_gift("idea", "Papi", "Un vase")
        self.assertEqual(self.page.get_by_role("button", name="Garder pour").count(), 0)
        self.page.clock.set_system_time(datetime(2026, 12, 28, 10))
        self.reload_once_saved()
        self.page.get_by_role("button", name="Garder pour 2027").click()
        self.page.locator(".badge.missing").wait_for()
        self.page.select_option("#gift-season", "2027")
        self.page.locator("li").get_by_text("Un vase").wait_for()
        self.page.locator(".badge.idea").first.wait_for()

    def test_shopping_list_is_printed_alone(self):
        """The list holds the ideas and their total, and nothing else is printed."""
        self.page.goto(f"{self.address}/cadeaux.html")
        self.record_gift("offered", "Mamie", "Un livre", price="12")
        self.assertFalse(self.page.locator("#shopping-open").is_visible())
        self.record_gift("idea", "Papi", "Un vase", price="20")
        self.record_gift("idea", "Papi", "Des gants")
        self.page.click("#shopping-open")
        self.assertEqual(self.page.locator("#shopping-list li").count(), 2)
        self.page.get_by_text("Total : 20 € + 1 sans prix").wait_for()
        self.page.emulate_media(media="print")
        self.assertTrue(self.page.locator("#shopping-list").is_visible())
        for hidden in ("#shopping-print", "#dashboard", ".top-bar"):
            self.assertFalse(self.page.locator(hidden).is_visible())
        self.page.set_viewport_size({"width": 700, "height": 120})
        self.assertGreaterEqual(self.page.locator("#shopping-title").bounding_box()["y"], 0)
