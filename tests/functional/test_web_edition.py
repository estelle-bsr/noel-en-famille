"""Journeys in a real browser, with the exported site served under a sub-folder like GitHub Pages."""

import json
from datetime import timedelta
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import StringIO
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

from django.core.management import call_command
from django.test import SimpleTestCase

from tests.functional.browser import DECEMBER_5, BrowserMixin

SITE_FOLDER = "noel-en-famille"


class QuietHandler(SimpleHTTPRequestHandler):
    """File server that does not write to the console."""

    def log_message(self, *args):
        """Ignore the message."""


class WebEditionTest(BrowserMixin, SimpleTestCase):
    """Data stays in the browser."""

    @classmethod
    def setUpClass(cls):
        """Export the site and serve it."""
        super().setUpClass()
        cls.folder = TemporaryDirectory()
        call_command("export_site", Path(cls.folder.name) / SITE_FOLDER, stdout=StringIO())
        cls.server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=cls.folder.name))
        Thread(target=cls.server.serve_forever, daemon=True).start()
        cls.address = f"http://127.0.0.1:{cls.server.server_port}/{SITE_FOLDER}"

    @classmethod
    def tearDownClass(cls):
        """Stop the server and delete the site."""
        cls.server.shutdown()
        cls.server.server_close()
        cls.folder.cleanup()
        super().tearDownClass()

    def test_data_survives_a_reload_and_never_leaves(self):
        """The browser only talks to the site itself, and only to read."""
        requests = []
        self.page.on("request", lambda request: requests.append((request.method, request.url)))
        self.create_child("Sacha")
        self.page.goto(f"{self.address}/calendrier.html")
        self.page.get_by_text("Le calendrier de Sacha").wait_for()
        for method, url in requests:
            self.assertEqual(method, "GET")
            self.assertTrue(url.startswith((self.address, "blob:")), url)
        self.assertEqual(self.context.cookies(), [])

    def test_last_door_opens_the_personalised_film(self):
        """The demonstration ends with the message of Father Christmas."""
        self.page.goto(f"{self.address}/calendrier.html?demo")
        self.page.click('.door[data-day="24"]')
        catalog = json.loads((Path(self.folder.name) / SITE_FOLDER / "data" / "exercises.json").read_text("utf-8"))
        questions = [question for bank in catalog["questions"]["english"].values() for question in bank]
        for _ in range(3):
            self.answer_question(questions)
        self.page.get_by_text("Lire l’histoire").click()
        self.page.get_by_text("Joyeux Noël, Camille !").wait_for()

    def test_film_is_saved_as_a_video(self):
        """A film is recorded in the browser and downloaded."""
        self.page.goto(f"{self.address}/calendrier.html?demo")
        self.page.click('.door[data-day="1"]')
        with self.page.expect_download(timeout=40000) as download:
            self.page.get_by_role("button", name="Enregistrer la vidéo").click()
        self.assertGreater(Path(download.value.path()).stat().st_size, 100_000)

    def test_backup_restores_everything(self):
        """A family erased by mistake comes back from its backup."""
        self.create_child("Inès")
        with self.page.expect_download() as download:
            self.page.click("#backup-export")
        for _ in range(2):
            self.page.click("#backup-erase")
        self.page.get_by_text("Aucun enfant pour l’instant").wait_for()
        self.page.set_input_files("#backup-import", download.value.path())
        self.page.get_by_role("heading", name="Inès").wait_for()

    def test_parents_code_protects_the_gifts(self):
        """The gifts stay hidden until the right code is typed."""
        self.create_child("Nour")
        self.page.fill("#settings-code", "4821")
        self.page.click("#settings-form button")
        self.page.goto(f"{self.address}/cadeaux.html")
        self.page.fill("#gate-code", "0000")
        self.page.keyboard.press("Enter")
        self.page.get_by_text("Ce code n’est pas le bon.").wait_for()
        self.assertFalse(self.page.locator("#gift-add").is_visible())
        self.page.fill("#gate-code", "4821")
        self.page.keyboard.press("Enter")
        self.page.locator("#gift-add").wait_for()

    def lock_gifts(self):
        """Record a gift, protect it with a code and return the recovery code."""
        self.create_child("Nour")
        self.page.goto(f"{self.address}/cadeaux.html")
        self.record_gift("idea", "Papi", "Un livre")
        self.page.goto(f"{self.address}/famille.html")
        self.page.fill("#settings-code", "4821")
        self.page.click("#settings-form button")
        recovery_code = self.page.locator("#settings-recovery-code").inner_text()
        self.page.goto(f"{self.address}/cadeaux.html")
        self.page.click("#parent-gate summary")
        return recovery_code

    def test_recovery_code_resets_the_parents_code(self):
        """The recovery code removes the forgotten code and keeps the gifts."""
        recovery_code = self.lock_gifts()
        self.page.fill("#recovery-code", "AAAA-AAAA")
        self.page.click("#recovery-form button")
        self.page.get_by_text("Ce code de secours n’est pas le bon.").wait_for()
        self.page.fill("#recovery-code", recovery_code.lower())
        self.page.click("#recovery-form button")
        self.page.get_by_text("Un livre").wait_for()
        self.page.reload()
        self.page.get_by_text("Un livre").wait_for()

    def test_losing_both_codes_only_costs_the_gifts(self):
        """Without any code, the gifts are erased unseen and the children are kept."""
        self.lock_gifts()
        for _ in range(2):
            self.page.click("#recovery-erase")
        self.page.get_by_role("heading", name="Qui gâtez-vous cette année ?").wait_for()
        self.page.goto(f"{self.address}/famille.html")
        self.page.get_by_role("heading", name="Nour").wait_for()

    def test_comfort_settings_change_the_exercise(self):
        """Calm mode asks one question, and the display follows the settings."""
        self.page.goto(f"{self.address}/famille.html")
        self.page.fill("#child-name", "Lou")
        for option in ("largeText", "calm", "colorBlind", "readAloud"):
            self.page.check(f"#comfort-{option}")
        self.page.click("#child-form button.primary")
        self.page.get_by_text("Le calendrier de Lou est prêt.").wait_for()
        self.page.goto(f"{self.address}/calendrier.html")
        self.page.click('.door[data-day="1"]')
        self.page.get_by_text("Question 1 sur 1").wait_for()
        self.assertEqual(self.page.locator("html[data-large-text][data-calm][data-color-blind]").count(), 1)

    def test_backup_reminder_can_be_postponed(self):
        """The reminder comes after a week, and leaves for a day when postponed."""
        self.create_child("Lou")
        self.page.clock.set_system_time(DECEMBER_5 + timedelta(days=8))
        self.page.goto(f"{self.address}/calendrier.html")
        reminder = self.page.get_by_text("pensez à télécharger une sauvegarde")
        reminder.wait_for()
        self.page.get_by_role("button", name="Plus tard").click()
        self.page.reload()
        self.page.locator(".door").first.wait_for()
        self.assertFalse(reminder.is_visible())

    def test_restoring_asks_before_replacing(self):
        """Existing data is only replaced after a confirmation."""
        self.create_child("Ancien")
        with self.page.expect_download() as download:
            self.page.click("#backup-export")
        self.create_child("Nouveau")
        self.page.set_input_files("#backup-import", download.value.path())
        self.page.get_by_text("Rien n’est encore modifié").wait_for()
        self.assertTrue(self.page.get_by_role("heading", name="Nouveau", exact=True).is_visible())
        self.page.get_by_role("button", name="Remplacer mes données").click()
        self.page.get_by_role("heading", name="Nouveau", exact=True).wait_for(state="detached")

    def test_questions_are_read_aloud(self):
        """The question is read by a voice of the device, with words instead of signs."""
        self.page.add_init_script("""
          window.spokenTexts = []
          speechSynthesis.getVoices = () => [
            { localService: false, lang: 'fr-FR', name: 'online' },
            { localService: true, lang: 'fr-FR', name: 'device' },
          ]
          speechSynthesis.speak = (speech) => window.spokenTexts.push([speech.voice.name, speech.text])
          window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text } }
        """)
        self.page.goto(f"{self.address}/famille.html")
        self.page.fill("#child-name", "Lou")
        self.page.check("#comfort-readAloud")
        self.page.click("#child-form button.primary")
        self.page.get_by_text("Le calendrier de Lou est prêt.").wait_for()
        self.page.goto(f"{self.address}/calendrier.html")
        self.page.click('.door[data-day="1"]')
        self.page.get_by_role("button", name="Écouter").click()
        spoken_texts = self.page.evaluate("window.spokenTexts")
        self.assertEqual(len(spoken_texts), 2)
        for voice, text in spoken_texts:
            self.assertEqual(voice, "device")
            self.assertNotRegex(text, r"[−×÷=+]")

    def test_nativity_has_its_own_story_and_crib(self):
        """The crib and the films follow the theme, and the parent chooses the last message."""
        self.page.goto(f"{self.address}/famille.html?demo")
        self.page.get_by_role("button", name="Modifier").click()
        self.assertFalse(self.page.locator("#child-finalMessage").is_visible())
        self.page.select_option("#child-theme", "nativity")
        self.page.select_option("#child-finalMessage", "family")
        self.page.click("#child-form button.primary")
        self.page.get_by_text("Le calendrier de Camille est prêt.").wait_for()
        self.page.goto(f"{self.address}/calendrier.html")
        self.page.get_by_text("Figures arrivées dans la crèche : 23 sur 24").wait_for()
        self.assertTrue(self.page.locator("#crib-picture").is_visible())
        self.page.click('.door[data-day="1"]')
        self.page.get_by_role("heading", name="Le temps de l’attente").wait_for()

    def test_themes_change_the_board(self):
        """Every universe opens without error, with its own board."""
        backgrounds = set()
        for theme in ("classic", "pirates", "creatures", "kingdom", "puppies", "heroes", "enchantedForest"):
            self.page.goto(f"{self.address}/famille.html?demo")
            self.page.get_by_role("button", name="Modifier").click()
            self.page.select_option("#child-theme", theme)
            self.page.click("#child-form button.primary")
            self.page.get_by_text("Le calendrier de Camille est prêt.").wait_for()
            self.page.goto(f"{self.address}/calendrier.html")
            self.page.locator(".door canvas").first.wait_for()
            backgrounds.add(self.page.eval_on_selector("#board", "board => getComputedStyle(board).backgroundImage"))
        self.assertEqual(len(backgrounds), 7)

    def test_report_sums_up_each_subject(self):
        """A child without any finished door has no report; the demonstration has five subjects."""
        self.create_child("Nour")
        self.assertEqual(self.page.get_by_role("button", name="Voir le bilan").count(), 0)
        self.page.goto(f"{self.address}/famille.html?demo")
        self.page.get_by_role("button", name="Voir le bilan").click()
        self.page.get_by_role("heading", name="Bilan de Camille").wait_for()
        self.page.get_by_text("23 cases terminées sur 24").last.wait_for()
        self.assertEqual(self.page.locator("#report-subjects li").count(), 5)

    def test_home_leads_to_both_parts(self):
        """The example family started from the home page fills the calendar and the gifts."""
        self.page.goto(f"{self.address}/?demo")
        self.page.get_by_role("link", name="Ouvrir le calendrier").click()
        self.page.get_by_text("Le calendrier de Camille").wait_for()
        self.page.get_by_role("link", name="Noël en famille").click()
        self.page.get_by_role("link", name="Gérer les cadeaux").click()
        self.page.get_by_role("heading", name="Mamie").wait_for()
