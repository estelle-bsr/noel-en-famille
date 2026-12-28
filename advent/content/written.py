"""Questions written by hand in the data files: French, English and discovery of the world."""

import json
import re
from pathlib import Path
from random import Random

from advent.content.question import CHOICE, ORDER, Question

DATA_FOLDER = Path(__file__).resolve().parent / "data"
WRONG_CHOICES = 3


def shuffled(pieces: list[str], random: Random) -> tuple[str, ...]:
    """Return the pieces in another order than the given one."""
    mixed = list(pieces)
    while mixed == pieces:
        random.shuffle(mixed)
    return tuple(mixed)


def choice_question(entry: dict) -> Question:
    """Create a multiple choice question from its data."""
    options = (entry["answer"], *entry["others"])
    return Question(CHOICE, entry["prompt"], entry["answer"], entry["hint"], entry["why"], options)


def letters_question(entry: dict, random: Random) -> Question:
    """Ask to put the letters of a word back in order."""
    word = entry["word"]
    hint = f"Le mot commence par « {word[0]} »."
    prompt = f"Remettez les lettres dans l'ordre : {entry['clue']}"
    return Question(ORDER, prompt, word, hint, f"Le mot est « {word} ».", shuffled(list(word), random))


def sentence_question(sentence: str, prompt: str, hint: str, random: Random) -> Question:
    """Ask to put the words of a sentence back in order."""
    words = sentence.split(" ")
    return Question(ORDER, prompt, sentence, hint, sentence, shuffled(words, random), " ")


def vocabulary_question(entry: list[str], vocabulary: list[list[str]], random: Random) -> Question:
    """Ask for the English translation of a word, among others of the same level."""
    french, english = entry
    others = [word for _, word in vocabulary if word != english]
    options = (english, *random.sample(others, WRONG_CHOICES))
    word = re.sub(r"^(a|an|the|to) ", "", english)
    letter_count = len(word.replace(" ", ""))
    hint = f"Sans son petit mot du début, la réponse commence par « {word[0]} » et compte {letter_count} lettres."
    if word == english:
        hint = f"La réponse commence par « {word[0]} » et compte {letter_count} lettres."
    prompt = f"Comment dit-on « {french} » en anglais ?"
    return Question(CHOICE, prompt, english, hint, f"« {french} » se dit « {english} ».", options)


def load_written_questions(subject: str, level: int, random: Random) -> list[Question]:
    """Return every question of a data file for one level."""
    data = json.loads((DATA_FOLDER / f"{subject}.json").read_text(encoding="utf-8"))
    content = data["levels"][str(level)]
    vocabulary = content.get("vocabulary", [])
    questions = [choice_question(entry) for entry in content.get("choices", [])]
    questions += [vocabulary_question(entry, vocabulary, random) for entry in vocabulary]
    questions += [letters_question(entry, random) for entry in content.get("letters", [])]
    for sentence in content.get("sentences", []):
        hint = f"La phrase commence par « {sentence.split(' ')[0]} »."
        questions.append(sentence_question(sentence, data["sentence_prompt"], hint, random))
    return questions
