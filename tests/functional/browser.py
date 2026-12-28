"""Browser shared by the functional tests."""

import os
from datetime import datetime

from playwright.sync_api import sync_playwright

# Playwright runs an event loop, which makes Django refuse database access without this.
os.environ["DJANGO_ALLOW_ASYNC_UNSAFE"] = "true"

DECEMBER_5 = datetime(2026, 12, 5, 10)
SAVE_CHECKS = 160
SAVE_CHECK_DELAY = 50


class BrowserMixin:
    """Open a fresh browser page for each test, and fail on any script error."""

    @classmethod
    def setUpClass(cls):
        """Start the browser: the one of CHROMIUM_PATH, or the one installed by Playwright."""
        super().setUpClass()
        cls.playwright = sync_playwright().start()
        cls.browser = cls.playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))

    @classmethod
    def tearDownClass(cls):
        """Stop the browser."""
        cls.browser.close()
        cls.playwright.stop()
        super().tearDownClass()

    def setUp(self):
        """Open an empty page, set on 5 December."""
        super().setUp()
        self.context = self.browser.new_context(accept_downloads=True)
        self.addCleanup(self.context.close)
        self.page = self.context.new_page()
        self.page.set_default_timeout(8000)
        self.page.clock.install(time=DECEMBER_5)
        self.errors = []
        self.page.on("pageerror", lambda error: self.errors.append(str(error)))
        self.page.on("console", lambda message: message.type == "error" and self.errors.append(message.text))
        self.addCleanup(lambda: self.assertEqual(self.errors, []))
        # A late save must not reach the database of the next test.
        self.addCleanup(self.wait_until_saved)

    def can_leave(self):
        """Tell whether the page can be left without the warning about a save in progress."""
        return self.page.evaluate("dispatchEvent(new Event('beforeunload', { cancelable: true }))")

    def wait_until_saved(self):
        """Wait for the end of the saves in progress."""
        for _ in range(SAVE_CHECKS):
            if self.can_leave():
                return
            self.page.wait_for_timeout(SAVE_CHECK_DELAY)
        self.fail("The data is still not saved.")

    def reload_once_saved(self):
        """Wait until everything is saved, then reload the page."""
        self.wait_until_saved()
        self.page.reload()

    def create_child(self, name="Zoé"):
        """Create a child from the family page."""
        self.page.goto(f"{self.address}/famille.html")
        self.page.fill("#child-name", name)
        self.page.select_option("#child-interest", "football")
        self.page.click("#child-form button.primary")
        self.page.get_by_text(f"Le calendrier de {name} est prêt.").wait_for()

    def record_gift(self, status, person, label, year="2026", price=""):
        """Add a gift from the gifts page."""
        self.page.click("#gift-add")
        self.page.check(f"#gift-form [value={status}]")
        self.page.fill("#gift-person", person)
        self.page.fill("#gift-label", label)
        self.page.fill("#gift-year", year)
        self.page.fill("#gift-price", price)
        self.page.click("#gift-submit")
        self.page.locator("#gift-dialog").wait_for(state="hidden")

    def answer_question(self, catalog):
        """Answer the displayed question correctly."""
        prompt = self.page.locator(".question-prompt").inner_text()
        shown = self.page.locator(".options button, .pieces button").all_inner_texts()
        question = next(
            entry
            for entry in catalog
            if entry["prompt"].replace("{items}", "ballons") == prompt and sorted(entry["options"]) == sorted(shown)
        )
        if question["kind"] == "choice":
            self.page.locator(".options").get_by_role("button", name=question["answer"], exact=True).click()
        elif question["kind"] == "input":
            self.page.fill(".answer-form input", question["answer"])
            self.page.get_by_role("button", name="Valider").click()
        else:
            separator = question["separator"]
            pieces = question["answer"].split(separator) if separator else list(question["answer"])
            for piece in pieces:
                self.page.locator(".pieces:not(.answer-line)").get_by_text(piece, exact=True).first.click()
        self.page.get_by_role("button", name="Continuer").click()
