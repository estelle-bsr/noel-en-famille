"""Catalog of every exercise, by subject and level."""

from functools import cache
from random import Random

from advent.content import logic, maths
from advent.content.question import LEVELS, Question
from advent.content.written import load_written_questions

SUBJECTS = {
    "maths": "Mathématiques",
    "french": "Français",
    "logic": "Logique",
    "english": "Anglais",
    "world": "Découverte du monde",
}
DRAWN_MAKERS = {"maths": maths.MAKERS, "logic": logic.MAKERS}
DRAWN_QUESTIONS_PER_LEVEL = 24


def draw_questions(makers: tuple[maths.Maker, ...], random: Random) -> list[Question]:
    """Draw questions from each maker in turn, without any duplicate."""
    questions: dict[str, Question] = {}
    turn = 0
    while len(questions) < DRAWN_QUESTIONS_PER_LEVEL:
        question = makers[turn % len(makers)](random)
        questions.setdefault(question.prompt, question)
        turn += 1
    return list(questions.values())


def build_questions(subject: str, level: int) -> list[dict]:
    """Return the questions of a subject and level, each with a stable identifier."""
    # The same seed gives the same questions: a saved progress stays valid after a restart.
    random = Random(f"{subject}-{level}")
    if subject in DRAWN_MAKERS:
        questions = draw_questions(DRAWN_MAKERS[subject][level], random)
    else:
        questions = load_written_questions(subject, level, random)
    return [question.to_json(f"{subject}-{level}-{rank}") for rank, question in enumerate(questions)]


@cache
def build_catalog() -> dict:
    """Return the whole catalog, as sent to the browser."""
    return {
        "levels": LEVELS,
        "subjects": SUBJECTS,
        "questions": {subject: {level: build_questions(subject, level) for level in LEVELS} for subject in SUBJECTS},
    }
