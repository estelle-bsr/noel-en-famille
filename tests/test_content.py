"""Checks on every exercise of the catalog."""

import re

from django.test import SimpleTestCase

from advent.content.catalog import SUBJECTS, build_catalog, build_questions
from advent.content.question import CHOICE, INPUT, LEVELS, ORDER

SMALLEST_BANK = 15


class CatalogTest(SimpleTestCase):
    """Every question must be answerable and unique."""

    def setUp(self):
        """List every question with its subject and level."""
        catalog = build_catalog()["questions"]
        self.banks = [(subject, level, catalog[subject][level]) for subject in SUBJECTS for level in LEVELS]
        self.questions = [question for _, _, bank in self.banks for question in bank]

    def test_each_bank_is_large_enough_for_the_season(self):
        """A child never sees the same question twice at a given level."""
        for subject, level, bank in self.banks:
            with self.subTest(subject=subject, level=level):
                self.assertGreaterEqual(len(bank), SMALLEST_BANK)
                self.assertEqual(len({question["prompt"] + question["answer"] for question in bank}), len(bank))

    def test_choices_contain_the_answer_once(self):
        """A multiple choice question has distinct options, including the answer."""
        for question in self.questions:
            if question["kind"] == CHOICE:
                with self.subTest(prompt=question["prompt"]):
                    self.assertEqual(question["options"].count(question["answer"]), 1)
                    self.assertEqual(len(set(question["options"])), len(question["options"]))

    def test_pieces_rebuild_the_answer(self):
        """The mixed pieces contain exactly the answer, in another order."""
        for question in self.questions:
            if question["kind"] == ORDER:
                with self.subTest(answer=question["answer"]):
                    separator = question["separator"]
                    pieces = question["answer"].split(separator) if separator else list(question["answer"])
                    self.assertCountEqual(question["options"], pieces)
                    self.assertNotEqual(list(question["options"]), pieces)

    def test_every_text_is_filled(self):
        """A question always has a hint and an explanation, and only known markers."""
        for question in self.questions:
            with self.subTest(prompt=question["prompt"]):
                self.assertTrue(question["hint"] and question["explanation"] and question["answer"])
                markers = set(re.findall(r"\{(\w*)\}", question["prompt"] + question["hint"]))
                self.assertLessEqual(markers, {"name", "items"})

    def test_written_operations_are_right(self):
        """Operations are computed again from the text shown to the child."""
        operations = {"+": int.__add__, "−": int.__sub__, "×": int.__mul__}
        checked = 0
        for question in self.questions:
            match = re.fullmatch(r"(\d+) ([+−×]) (\d+) = \?", question["prompt"])
            if match:
                first, sign, second = match.groups()
                self.assertEqual(str(operations[sign](int(first), int(second))), question["answer"])
                checked += 1
        self.assertGreater(checked, 0)

    def test_typed_answers_are_simple(self):
        """Typed answers are a positive number or a single lower case word."""
        for question in self.questions:
            if question["kind"] == INPUT:
                self.assertRegex(question["answer"], r"^(\d+|[a-z]+)$")

    def test_questions_are_stable(self):
        """Two launches give the same questions, so a saved progress stays valid."""
        self.assertEqual(build_questions("maths", 3), build_questions("maths", 3))
