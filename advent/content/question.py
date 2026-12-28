"""Format shared by every exercise question."""

from dataclasses import asdict, dataclass

LEVELS = {1: "CP", 2: "CE1", 3: "CE2", 4: "CM1", 5: "CM2"}

CHOICE = "choice"
INPUT = "input"
ORDER = "order"


@dataclass(frozen=True)
class Question:
    """A question as the browser receives it.

    The prompt may contain {name} and {items}, replaced in the browser by the child's
    first name and favourite things: nothing personal ever reaches this code.
    `options` holds the choices, or the pieces to put back in order.
    """

    kind: str
    prompt: str
    answer: str
    hint: str
    explanation: str
    options: tuple[str, ...] = ()
    separator: str = ""

    def to_json(self, identifier: str) -> dict:
        """Return the dictionary sent to the browser."""
        return {"id": identifier, **asdict(self)}


def number_question(prompt: str, answer: int | str, hint: str, explanation: str) -> Question:
    """Create a question answered by typing a number."""
    return Question(INPUT, prompt, str(answer), hint, explanation)
