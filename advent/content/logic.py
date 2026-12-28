"""Logic questions: sequences, deductions and secret codes."""

from collections.abc import Callable
from itertools import pairwise
from random import Random

from advent.content.question import CHOICE, INPUT, Question, number_question

Maker = Callable[[Random], Question]

SEQUENCE_LENGTH = 5
ELVES = ("Flocon", "Cannelle", "Grelot", "Noisette", "Praline", "Sapinou")
CODED_WORDS = ("LUGE", "NEIGE", "RENNE", "SAPIN", "LUTIN", "ETOILE", "HIVER", "CADEAU", "BOUGIE", "FLOCON")
SHAPES = ("étoile", "boule", "sapin", "cloche", "lune")


def sequence_question(numbers: list[int], hint: str) -> Question:
    """Ask for the last number of a sequence."""
    shown = ", ".join(map(str, numbers[:-1]))
    full = ", ".join(map(str, numbers))
    return number_question(f"Continuez la suite : {shown}, ?", numbers[-1], hint, full)


def regular_sequence(steps: tuple[int, ...], largest_start: int) -> Maker:
    """Return a maker of sequences that always add the same number."""

    def make(random: Random) -> Question:
        """Continue a sequence with a fixed step."""
        step = random.choice(steps)
        start = random.randint(max(0, -step * SEQUENCE_LENGTH), largest_start)
        numbers = [start + step * rank for rank in range(SEQUENCE_LENGTH)]
        return sequence_question(numbers, "De combien passe-t-on d'un nombre au suivant ?")

    return make


def multiplied_sequence(random: Random) -> Question:
    """Ask for a sequence that always multiplies by the same number."""
    start, factor = random.randint(1, 9), random.choice((2, 3))
    numbers = [start * factor**rank for rank in range(SEQUENCE_LENGTH)]
    return sequence_question(numbers, "Ici, on n'ajoute pas : on multiplie toujours par le même nombre.")


def growing_step_sequence(random: Random) -> Question:
    """Ask for a sequence whose step grows by one each time."""
    start, first_step = random.randint(1, 20), random.randint(1, 6)
    numbers = [start]
    for step in range(first_step, first_step + SEQUENCE_LENGTH - 1):
        numbers.append(numbers[-1] + step)
    return sequence_question(numbers, "Écrivez l'écart entre deux nombres : que devient-il ?")


def summed_sequence(random: Random) -> Question:
    """Ask for a sequence where each number is the sum of the two before it."""
    numbers = [random.randint(1, 5), random.randint(2, 8)]
    while len(numbers) < SEQUENCE_LENGTH + 1:
        numbers.append(numbers[-1] + numbers[-2])
    return sequence_question(numbers, "Additionnez deux nombres voisins et regardez le suivant.")


def repeated_pattern(random: Random) -> Question:
    """Ask which shape comes next on a garland."""
    pattern = random.sample(SHAPES, random.choice((2, 3)))
    shown = (pattern * 3)[: len(pattern) * 2 + random.randint(0, len(pattern) - 1)]
    answer = pattern[len(shown) % len(pattern)]
    prompt = f"Sur la guirlande, on voit : {', '.join(shown)}… Qu'est-ce qui vient ensuite ?"
    explanation = f"Le motif « {', '.join(pattern)} » se répète."
    return Question(CHOICE, prompt, answer, "Lisez la guirlande à voix haute.", explanation, SHAPES)


def ranking(size: int) -> Maker:
    """Return a maker of deductions about the order of arrival of `size` elves."""

    def make(random: Random) -> Question:
        """Describe who arrived before whom."""
        order = random.sample(ELVES, size)
        clues = [f"{first} arrive juste avant {second}" for first, second in pairwise(order)]
        random.shuffle(clues)
        rank, place = random.choice(((0, "en premier"), (size - 1, "en dernier")))
        prompt = f"Des lutins font la course. {'. '.join(clues)}. Qui arrive {place} ?"
        explanation = f"L'ordre d'arrivée est : {', '.join(order)}."
        hint = "Écrivez les prénoms sur une ligne, dans l'ordre."
        return Question(CHOICE, prompt, order[rank], hint, explanation, tuple(order))

    return make


def secret_code(largest_shift: int) -> Maker:
    """Return a maker of words to decode, whose letters were moved along the alphabet."""

    def make(random: Random) -> Question:
        """Shift the letters of a word."""
        word, shift = random.choice(CODED_WORDS), random.randint(1, largest_shift)
        coded = "".join(chr((ord(letter) - ord("A") + shift) % 26 + ord("A")) for letter in word)
        letters = "1 lettre" if shift == 1 else f"{shift} lettres"
        prompt = (
            f"Message secret : {coded}. Chaque lettre a été avancée de {letters} dans l'alphabet. Quel est le mot ?"
        )
        hint = f"Reculez de {letters} : la première lettre est {word[0]}."
        return Question(INPUT, prompt, word.lower(), hint, f"{coded} devient {word}.")

    return make


MAKERS: dict[int, tuple[Maker, ...]] = {
    1: (regular_sequence((1, 2), 9), repeated_pattern, regular_sequence((5, 10), 5), ranking(3)),
    2: (regular_sequence((3, 4, 5), 20), regular_sequence((-2, -3), 40), repeated_pattern, ranking(3)),
    3: (regular_sequence((6, 7, 25), 50), regular_sequence((-4, -5), 80), secret_code(1), ranking(4)),
    4: (multiplied_sequence, growing_step_sequence, secret_code(2), ranking(5)),
    5: (summed_sequence, growing_step_sequence, secret_code(4), ranking(6)),
}
