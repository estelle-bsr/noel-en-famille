"""Local server: pages, saved data and protections."""

import json
from unittest.mock import patch

from django.test import Client, TestCase

from advent.models import FamilyState
from advent.pages import PAGES

STATE_ADDRESS = "/api/state"


class PagesTest(TestCase):
    """Pages and exercises are served."""

    def test_every_page_answers(self):
        """Each page is served under its own title, in the local edition."""
        for page in PAGES:
            response = self.client.get(f"/{page.file_name}")
            self.assertContains(response, page.title.replace("'", "&#x27;"))
            self.assertContains(response, 'data-edition="local"')

    def test_pages_have_no_inline_code(self):
        """The content security policy forbids inline scripts and styles."""
        for page in PAGES:
            html = self.client.get(f"/{page.file_name}").content.decode()
            self.assertIn("default-src 'none'", html)
            self.assertNotIn("<style", html)
            self.assertNotRegex(html, r"\son\w+=|\sstyle=")

    def test_exercises_are_served(self):
        """The browser receives the catalog."""
        catalog = self.client.get("/data/exercises.json").json()
        self.assertIn("maths", catalog["questions"])


class FamilyStateTest(TestCase):
    """Data of the family."""

    def send(self, content, client=None, **headers):
        """Send a document to the server."""
        return (client or self.client).put(STATE_ADDRESS, content, content_type="application/json", **headers)

    def test_state_is_empty_at_first_launch(self):
        """Nothing is saved before the family enters something."""
        self.assertEqual(self.client.get(STATE_ADDRESS).json(), {"state": None})

    def test_state_is_saved_replaced_and_erased(self):
        """The last document wins, and a single row is kept."""
        for name in ("Camille", "Sacha"):
            document = {"version": 1, "children": [{"name": name}]}
            self.assertEqual(self.send(json.dumps(document)).status_code, 204)
        self.assertEqual(self.client.get(STATE_ADDRESS).json()["state"]["children"][0]["name"], "Sacha")
        self.assertEqual(FamilyState.objects.count(), 1)
        self.assertEqual(self.client.delete(STATE_ADDRESS).status_code, 204)
        self.assertIsNone(FamilyState.load())

    def test_unusable_documents_are_refused(self):
        """Broken JSON and unknown documents never replace the saved data."""
        for content in ("{broken", "[]", '{"version": 99}', "\\xff"):
            self.assertEqual(self.send(content).status_code, 400)
        self.assertIsNone(FamilyState.load())

    def test_other_sites_cannot_write(self):
        """A request without the anti-forgery token is refused."""
        strict_client = Client(enforce_csrf_checks=True)
        self.assertEqual(self.send('{"version": 1}', strict_client).status_code, 403)
        strict_client.get("/")
        token = strict_client.cookies["csrftoken"].value
        response = self.send('{"version": 1}', strict_client, headers={"X-CSRFToken": token})
        self.assertEqual(response.status_code, 204)

    def test_other_host_names_are_refused(self):
        """A foreign domain pointed at this computer gets no data."""
        response = self.client.get(STATE_ADDRESS, headers={"host": "attacker.example"})
        self.assertEqual(response.status_code, 400)


class QuitTest(TestCase):
    """End of the application."""

    @patch("advent.views.Timer")
    def test_only_the_pages_can_stop_the_server(self, timer):
        """A plain link or another site cannot close the application."""
        self.assertEqual(self.client.get("/api/quit").status_code, 405)
        self.assertEqual(Client(enforce_csrf_checks=True).post("/api/quit").status_code, 403)
        timer.assert_not_called()
        self.assertEqual(self.client.post("/api/quit").status_code, 204)
        timer.return_value.start.assert_called_once()
