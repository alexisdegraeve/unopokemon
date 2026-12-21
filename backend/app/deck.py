from .models import Card

COLORS = ("red", "yellow", "green", "blue")
ACTIONS = ("skip", "reverse", "draw2")


def build_deck() -> list[Card]:
    """Jeu UNO officiel : 108 cartes (25 par couleur + 8 jokers)."""
    cards: list[Card] = []
    counter = 0

    def add(color: str, value: str) -> None:
        nonlocal counter
        counter += 1
        cards.append(Card(id=f"c{counter}", color=color, value=value))

    for color in COLORS:
        add(color, "0")
        for value in (*[str(n) for n in range(1, 10)], *ACTIONS):
            add(color, value)
            add(color, value)
    for value in ("wild", "wild4"):
        for _ in range(4):
            add("wild", value)
    return cards


def card_points(card: Card) -> int:
    if card.color == "wild":
        return 50
    if card.value in ("skip", "reverse", "draw2"):
        return 20
    return int(card.value)
