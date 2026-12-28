"""Mathematics questions, drawn at random for each level."""

from collections.abc import Callable
from random import Random

from advent.content.question import Question, number_question

Maker = Callable[[Random], Question]


def addition(smallest: int, largest: int) -> Maker:
    """Return a maker of additions whose terms lie between the two bounds."""

    def make(random: Random) -> Question:
        """Add two numbers."""
        first, second = random.randint(smallest, largest), random.randint(smallest, largest)
        total = first + second
        hint = f"Commencez à {max(first, second)}, puis ajoutez {min(first, second)}."
        return number_question(f"{first} + {second} = ?", total, hint, f"{first} + {second} = {total}")

    return make


def subtraction(smallest: int, largest: int) -> Maker:
    """Return a maker of subtractions with a positive result."""

    def make(random: Random) -> Question:
        """Subtract one number from another."""
        removed, rest = random.randint(smallest, largest), random.randint(smallest, largest)
        start = removed + rest
        hint = f"Cherchez ce qu'il faut ajouter à {removed} pour arriver à {start}."
        return number_question(f"{start} − {removed} = ?", rest, hint, f"{removed} + {rest} = {start}")

    return make


def multiplication(tables: tuple[int, ...], largest: int) -> Maker:
    """Return a maker of multiplications: a number of `tables` times 2 to `largest`."""

    def make(random: Random) -> Question:
        """Multiply two numbers."""
        table, factor = random.choice(tables), random.randint(2, largest)
        product = table * factor
        hint = f"Pensez à {table} × {factor - 1} = {table * (factor - 1)}, puis ajoutez {table}."
        return number_question(f"{table} × {factor} = ?", product, hint, f"{table} × {factor} = {product}")

    return make


def gift_problem(smallest: int, largest: int) -> Maker:
    """Return a maker of addition problems about the child's favourite things."""

    def make(random: Random) -> Question:
        """Tell a story of gifts to add."""
        first, second = random.randint(smallest, largest), random.randint(smallest, largest)
        prompt = (
            f"Dans la hotte, il y a {first} {{items}}. Un lutin en ajoute {second}. "
            "Combien de {items} y a-t-il maintenant ?"
        )
        hint = "Le lutin en ajoute : faut-il additionner ou soustraire ?"
        return number_question(prompt, first + second, hint, f"{first} + {second} = {first + second}")

    return make


def complement_to_ten(random: Random) -> Question:
    """Ask what is missing to reach ten."""
    start = random.randint(1, 9)
    prompt = f"{start} boules sont accrochées au sapin. Combien en manque-t-il pour en avoir 10 ?"
    return number_question(prompt, 10 - start, "Comptez sur vos doigts jusqu'à 10.", f"{start} + {10 - start} = 10")


def sharing_problem(random: Random) -> Question:
    """Ask for an exact division, told as a fair share."""
    children, share = random.randint(3, 9), random.randint(4, 12)
    total = children * share
    prompt = f"{total} {{items}} sont partagés entre {children} enfants, à parts égales. Combien pour chacun ?"
    hint = f"Cherchez dans la table de {children} : {children} × ? = {total}."
    return number_question(prompt, share, hint, f"{total} ÷ {children} = {share}")


def change_problem(random: Random) -> Question:
    """Ask for the change given on a banknote."""
    banknote = random.choice((20, 50))
    price = random.randint(6, banknote - 3)
    prompt = f"Un cadeau coûte {price} €. Vous payez avec un billet de {banknote} €. Combien d'euros vous rend-on ?"
    explanation = f"{banknote} − {price} = {banknote - price}"
    return number_question(prompt, banknote - price, f"Allez de {price} jusqu'à {banknote}.", explanation)


def fraction_problem(random: Random) -> Question:
    """Ask for a fraction of a quantity."""
    denominator = random.choice((3, 4, 5, 6))
    numerator, share = random.randint(2, denominator - 1), random.randint(3, 12)
    total = denominator * share
    prompt = f"Combien font {numerator}/{denominator} de {total} biscuits ?"
    hint = f"Partagez d'abord {total} en {denominator} parts égales."
    explanation = f"{total} ÷ {denominator} = {share}, puis {share} × {numerator} = {share * numerator}"
    return number_question(prompt, share * numerator, hint, explanation)


def duration_problem(random: Random) -> Question:
    """Ask how many minutes separate two times within three hours."""
    start_hour, start_minute = random.randint(8, 18), random.choice((0, 15, 30, 45))
    minutes = random.choice((35, 50, 70, 85, 95, 110, 125))
    end = start_hour * 60 + start_minute + minutes
    start_text, end_text = f"{start_hour} h {start_minute:02d}", f"{end // 60} h {end % 60:02d}"
    prompt = f"Un film commence à {start_text} et finit à {end_text}. Combien de minutes dure-t-il ?"
    explanation = f"De {start_text} à {end_text}, il y a {minutes} minutes."
    return number_question(prompt, minutes, "Une heure vaut 60 minutes.", explanation)


def percentage_problem(random: Random) -> Question:
    """Ask for the price after a reduction."""
    price, percentage = random.randint(2, 12) * 20, random.choice((10, 20, 25, 50))
    reduction = price * percentage // 100
    prompt = f"Un jouet coûte {price} €. Son prix baisse de {percentage} %. Quel est son nouveau prix, en euros ?"
    explanation = f"{percentage} % de {price} = {reduction}, et {price} − {reduction} = {price - reduction}"
    return number_question(prompt, price - reduction, f"Calculez d'abord {percentage} % de {price}.", explanation)


def perimeter_problem(random: Random) -> Question:
    """Ask for the length of ribbon around a rectangle."""
    width, length = random.randint(5, 25), random.randint(26, 60)
    total = 2 * (width + length)
    prompt = (
        f"Une carte de vœux mesure {length} cm sur {width} cm. "
        "Combien de centimètres de ruban faut-il pour en faire le tour ?"
    )
    explanation = f"2 × ({length} + {width}) = {total}"
    return number_question(prompt, total, "Le tour du rectangle, c'est son périmètre.", explanation)


def proportion_problem(random: Random) -> Question:
    """Ask to scale a recipe."""
    people, quantity = random.randint(2, 6), random.randint(3, 9) * 10
    factor = random.randint(2, 5)
    result = quantity * factor
    prompt = (
        f"Pour {people} personnes, il faut {quantity} g de chocolat. "
        f"Combien de grammes faut-il pour {people * factor} personnes ?"
    )
    hint = f"Combien de fois y a-t-il {people} personnes dans {people * factor} ?"
    return number_question(prompt, result, hint, f"{quantity} × {factor} = {result}")


MAKERS: dict[int, tuple[Maker, ...]] = {
    1: (addition(1, 9), subtraction(1, 9), complement_to_ten, gift_problem(2, 9)),
    2: (addition(11, 48), subtraction(11, 45), multiplication((2, 5, 10), 10), gift_problem(12, 40)),
    3: (multiplication((3, 4, 6, 7, 8), 10), addition(110, 480), sharing_problem, change_problem),
    4: (multiplication((12, 15, 25, 30), 9), subtraction(150, 900), fraction_problem, duration_problem),
    5: (percentage_problem, perimeter_problem, proportion_problem, multiplication((14, 23, 35, 48), 12)),
}
