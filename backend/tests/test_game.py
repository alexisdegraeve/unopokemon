import pytest

from app.deck import build_deck
from app.game import Game, RuleError
from app.models import Card


class FakePlayer:
    def __init__(self, name: str, score: int) -> None:
        self.name = name
        self.score = score


def make_game(count: int = 2) -> Game:
    if count == 2:
        game = Game("test", "duo", ["Alice", "Bob"])
    else:
        game = Game("test", "bots", ["A", "B", "C", "D"])
    # Déterminisme : la carte retournée peut avoir changé le tour / le sens.
    game.current = 0
    game.direction = 1
    return game


def play_effect(game: Game, value: str) -> None:
    player = game.player
    color = "wild" if value == "wild4" else game.active_color
    card = Card(id=f"effect-{value}", color=color, value=value)
    player.hand.append(card)
    game.play(player.id, card.id, "green" if value == "wild4" else None)


def test_deck_is_complete() -> None:
    deck = build_deck()
    assert len(deck) == 108
    assert sum(c.value == "wild4" for c in deck) == 4
    assert sum(c.color == "red" for c in deck) == 25


def test_deal_and_turn_up_card() -> None:
    game = make_game()
    assert all(len(p.hand) >= 7 for p in game.players)
    assert len(game.discard) == 1
    assert game.discard[-1].color != "wild"
    assert game.active_color == game.discard[-1].color


def test_play_matching_color_and_reject_invalid() -> None:
    game = make_game()
    player = game.player
    good = Card(id="good", color=game.active_color, value="9")
    player.hand.append(good)
    game.play(player.id, "good")
    assert good in game.discard
    assert game.player is not player

    game = make_game()
    player = game.player
    top = game.discard[-1]
    other = next(c for c in game.COLORS if c != game.active_color)
    bad = Card(id="bad", color=other, value="9" if top.value != "9" else "8")
    player.hand.append(bad)
    with pytest.raises(RuleError):
        game.play(player.id, "bad")


@pytest.mark.parametrize("count,expected", [(2, 1), (4, 2)])
@pytest.mark.parametrize("value,draw", [("draw2", 2), ("wild4", 4)])
def test_draw_effects_advance_turn(
    count: int, expected: int, value: str, draw: int
) -> None:
    game = make_game(count)
    victim = game.next_player()
    before = len(victim.hand)

    play_effect(game, value)

    assert len(victim.hand) == before + draw
    assert game.current == expected
    assert game.player is game.players[expected]
    # À 2 joueurs l'adversaire joue après avoir pioché ; à 4 il est sauté.
    assert game.player is victim if count == 2 else game.player is not victim
    if value == "wild4":
        assert game.active_color == "green"


@pytest.mark.parametrize("count,expected", [(2, 0), (4, 2)])
def test_skip_skips_next_player(count: int, expected: int) -> None:
    game = make_game(count)
    victim = game.next_player()

    play_effect(game, "skip")

    assert game.current == expected
    assert game.player is not victim


def test_reverse_acts_as_skip_with_two_players() -> None:
    game = make_game()
    player = game.player
    play_effect(game, "reverse")
    assert game.player is player


def test_wild_four_follows_direction_with_four_players() -> None:
    game = make_game(4)
    game.current = 1
    game.direction = -1
    victim = game.next_player()
    before = len(victim.hand)

    play_effect(game, "wild4")

    assert len(victim.hand) == before + 4
    assert game.current == (1 + 2 * -1) % 4


def test_round_end_and_scoring() -> None:
    game = make_game()
    player = game.player
    player.hand = [Card(id="win", color=game.active_color, value="5")]
    game.players[1].hand = [
        Card(id="a", color="red", value="7"),
        Card(id="b", color="wild", value="wild4"),
    ]
    game.play(player.id, "win")
    assert game.phase == "round_over"
    assert game.winner == player.id
    assert player.score == 57


def test_uno_penalty_when_not_called() -> None:
    game = make_game()
    player = game.player
    player.hand = [
        Card(id="c1", color=game.active_color, value="5"),
        Card(id="c2", color="red", value="1"),
    ]
    game.play(player.id, "c1")
    assert game.uno_pending == player.id
    before = len(player.hand)
    game.draw(game.player.id)
    assert len(player.hand) == before + 2


def test_history_logs_actions() -> None:
    game = make_game()
    player = game.player
    player.hand.append(Card(id="log", color=game.active_color, value="9"))
    game.play(player.id, "log")
    entry = game.history[-1]
    assert entry["player"] == player.name
    assert entry["color"] == player.color
    assert entry["time"]
    assert player.name in entry["text"] and "joue" in entry["text"]
    assert game.public_state()["history"] == game.history


def test_history_logs_penalty_draw() -> None:
    game = make_game()
    play_effect(game, "draw2")
    assert any("pioche 2 cartes" in entry["text"] for entry in game.history)


def test_history_shows_chosen_color_for_wild_cards() -> None:
    game = make_game()
    player = game.player
    player.hand.append(Card(id="w4-color", color="wild", value="wild4"))
    game.play(player.id, "w4-color", "green")
    assert any("vert" in entry["text"] for entry in game.history)

    game = make_game()
    player = game.player
    player.hand.append(Card(id="w-color", color="wild", value="wild"))
    game.play(player.id, "w-color", "blue")
    assert any("bleu" in entry["text"] for entry in game.history)


def test_draw_reveals_card_then_passes() -> None:
    game = make_game()
    player = game.player
    top = game.discard[-1]
    other = next(c for c in game.COLORS if c != game.active_color)
    bad = Card(id="bad-draw", color=other, value="9" if top.value != "9" else "8")
    game.draw_pile.append(bad)

    game.draw(player.id)

    assert bad in player.hand
    assert game.player is not player
    draw = game.public_state()["last_draw"]
    assert draw["player_id"] == player.id
    assert draw["card"]["id"] == "bad-draw"


def test_bot_passes_after_unplayable_draw() -> None:
    game = make_game(4)
    game.current = 1
    bot = game.player
    bot.hand = []
    top = game.discard[-1]
    other = next(c for c in game.COLORS if c != game.active_color)
    bad = Card(id="bad-bot", color=other, value="9" if top.value != "9" else "8")
    game.draw_pile.append(bad)

    game.bot_turn()

    assert game.player is not bot
    assert not game.must_play_or_pass


def test_best_score_is_kept_in_db(tmp_path, monkeypatch) -> None:
    import app.db as db

    monkeypatch.setattr(db, "DB_PATH", str(tmp_path / "scores.db"))
    db.init_db()
    db.save_scores([FakePlayer("Alice", 120), FakePlayer("Bob", 40)])
    db.save_scores([FakePlayer("Alice", 80), FakePlayer("Bob", 90)])
    rows = {r["name"]: r["score"] for r in db.best_scores()}
    assert rows == {"Alice": 120, "Bob": 90}
