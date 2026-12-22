import random
from datetime import datetime

from .deck import build_deck, card_points
from .models import Card


class RuleError(ValueError):
    """Coup interdit par les règles du UNO."""


class Player:
    def __init__(
        self, pid: str, name: str, is_bot: bool = False, color: str = "yellow"
    ) -> None:
        self.id = pid
        self.name = name
        self.is_bot = is_bot
        self.color = color
        self.hand: list[Card] = []
        self.score = 0


class Game:
    COLORS = ("red", "yellow", "green", "blue")
    COLOR_NAMES = {"red": "rouge", "yellow": "jaune", "green": "vert", "blue": "bleu"}
    PLAYER_COLORS = ("yellow", "red", "blue", "green")

    def __init__(self, game_id: str, mode: str = "duo", names: list[str] | None = None) -> None:
        names = [n.strip() for n in (names or [])]
        if mode == "bots":
            defaults = ["Vous [Yellow]", "Raichu [Red]", "Machollo [Blue]", "Schiggy [Green]"]
            count = 4
        else:
            defaults = ["Joueur 1", "Joueur 2"]
            count = 2
        self.id = game_id
        self.mode = mode
        self.players = [
            Player(
                f"p{i + 1}",
                names[i] if i < len(names) and names[i] else defaults[i],
                is_bot=(mode == "bots" and i > 0),
                color=self.PLAYER_COLORS[i % len(self.PLAYER_COLORS)],
            )
            for i in range(count)
        ]
        self.round = 0
        self.phase = "playing"
        self.winner: str | None = None
        self.message = ""
        self.direction = 1
        self.current = 0
        self.draw_pile: list[Card] = []
        self.discard: list[Card] = []
        self.active_color: str | None = None
        self.uno_pending: str | None = None
        self.must_play_or_pass = False
        self.drawn_card: str | None = None
        self.last_draw: dict | None = None
        self.draw_seq = 0
        self.history: list[dict] = []
        self.start_round()

    # --- helpers ---------------------------------------------------------
    @property
    def player(self) -> Player:
        return self.players[self.current]

    def log(self, text: str, player: Player | None = None) -> None:
        self.history.append(
            {
                "time": datetime.now().strftime("%H:%M"),
                "player": player.name if player else "",
                "color": player.color if player else "wild",
                "text": text,
            }
        )
        if len(self.history) > 40:
            del self.history[:-40]

    def by_id(self, player_id: str) -> Player:
        for player in self.players:
            if player.id == player_id:
                return player
        raise RuleError("Joueur inconnu.")

    def next_player(self) -> Player:
        return self.players[(self.current + self.direction) % len(self.players)]

    def advance(self) -> None:
        self.current = (self.current + self.direction) % len(self.players)

    def draw_one(self) -> Card:
        if not self.draw_pile:
            top = self.discard.pop()
            self.draw_pile = self.discard
            self.discard = [top]
            random.shuffle(self.draw_pile)
        return self.draw_pile.pop()

    def give(self, player: Player, count: int) -> None:
        for _ in range(count):
            player.hand.append(self.draw_one())

    def can_play(self, card: Card) -> bool:
        if card.color == "wild":
            return True
        return card.color == self.active_color or card.value == self.discard[-1].value

    def require_turn(self, player_id: str) -> None:
        if self.phase != "playing":
            raise RuleError("La manche est terminée.")
        if player_id != self.player.id:
            raise RuleError("Ce n'est pas votre tour.")

    def settle_uno(self, actor_id: str) -> None:
        if self.uno_pending and self.uno_pending != actor_id:
            target = self.by_id(self.uno_pending)
            self.give(target, 2)
            self.message = f"{target.name} n'a pas annoncé UNO : +2 cartes."
            self.log(self.message, target)
            self.uno_pending = None

    # --- manche ----------------------------------------------------------
    def start_round(self) -> None:
        self.round += 1
        self.phase = "playing"
        self.winner = None
        self.uno_pending = None
        self.must_play_or_pass = False
        self.drawn_card = None
        self.direction = 1
        self.current = (self.round - 1) % len(self.players)
        self.draw_pile = build_deck()
        random.shuffle(self.draw_pile)
        self.discard = []
        for player in self.players:
            player.hand = []
        for _ in range(7):
            for player in self.players:
                player.hand.append(self.draw_pile.pop())

        top = self.draw_pile.pop()
        while top.color == "wild":
            self.draw_pile.insert(0, top)
            top = self.draw_pile.pop()
        self.discard.append(top)
        self.active_color = top.color

        if top.value == "skip":
            self.advance()
        elif top.value == "reverse":
            self.direction = -1
            self.advance()
        elif top.value == "draw2":
            self.give(self.player, 2)
            self.advance()
        self.message = (
            f"Manche {self.round} : {self.card_label(top)} retournée. "
            f"{self.player.name} commence."
        )
        self.log(self.message, self.player)

    # --- actions ---------------------------------------------------------
    def play(self, player_id: str, card_id: str, color: str | None = None, uno: bool = False) -> None:
        self.require_turn(player_id)
        self.settle_uno(player_id)
        player = self.player
        card = next((c for c in player.hand if c.id == card_id), None)
        if card is None:
            raise RuleError("Cette carte n'est pas dans la main.")
        if self.must_play_or_pass and card.id != self.drawn_card:
            raise RuleError("Après une pioche, jouez la carte piochée ou passez.")
        if not self.can_play(card):
            raise RuleError("Coup invalide : couleur ou valeur différente.")
        if card.color == "wild":
            if color not in self.COLORS:
                raise RuleError("Choisissez une couleur pour le joker.")
            self.active_color = color
        else:
            self.active_color = card.color

        player.hand.remove(card)
        self.discard.append(card)
        self.must_play_or_pass = False
        self.drawn_card = None

        if not player.hand:
            self.end_round(player)
            return
        if len(player.hand) == 1 and not uno:
            self.uno_pending = player.id

        effect = card.value
        if effect == "reverse":
            self.direction *= -1
        penalty = ""
        penalty_player: Player | None = None
        if effect in ("draw2", "wild4"):
            penalty_player = self.next_player()
            amount = 2 if effect == "draw2" else 4
            self.give(penalty_player, amount)
            penalty = (
                f"{penalty_player.name} pioche {amount} cartes "
                f"({self.card_label(card)} de {player.name})."
            )

        # +2, +4 et Passer sautent le joueur suivant : un seul calcul du nombre
        # de cases à avancer (jamais d'incrément en double).
        # À 2 joueurs, +2/+4 : l'adversaire pioche puis joue quand même.
        steps = 1
        if effect == "skip":
            steps = 2
        elif effect in ("draw2", "wild4"):
            steps = 1 if len(self.players) == 2 else 2
        elif effect == "reverse" and len(self.players) == 2:
            steps = 2
        for _ in range(steps):
            self.advance()

        label = self.card_label(card)
        if card.color == "wild" and color:
            label += f" (couleur : {self.COLOR_NAMES[color]})"
        suffix = " UNO !" if len(player.hand) == 1 and uno else ""
        self.message = f"{player.name} joue {label}.{suffix}"
        self.log(self.message, player)
        if penalty_player:
            self.log(penalty, penalty_player)

    def draw(self, player_id: str) -> None:
        self.require_turn(player_id)
        self.settle_uno(player_id)
        if self.must_play_or_pass:
            raise RuleError("Jouez la carte piochée ou passez.")
        player = self.player
        card = self.draw_one()
        self.player.hand.append(card)
        self.last_draw = {
            "seq": self.draw_seq,
            "player_id": player.id,
            "player_name": player.name,
            "card": card.model_dump(),
        }
        self.draw_seq += 1
        if self.can_play(card):
            self.must_play_or_pass = True
            self.drawn_card = card.id
            self.message = f"{self.player.name} pioche {self.card_label(card)} : carte jouable."
        else:
            self.message = f"{self.player.name} pioche {self.card_label(card)} et passe."
            self.advance()
        self.log(self.message, player)

    def pass_turn(self, player_id: str) -> None:
        self.require_turn(player_id)
        if not self.must_play_or_pass:
            raise RuleError("Vous n'avez pas de carte piochée à passer.")
        self.must_play_or_pass = False
        self.drawn_card = None
        self.message = f"{self.player.name} passe son tour."
        self.log(self.message, self.player)
        self.advance()

    def call_uno(self, player_id: str) -> None:
        if self.uno_pending != player_id:
            raise RuleError("Aucun UNO à annoncer.")
        player = self.by_id(player_id)
        self.uno_pending = None
        self.message = f"{player.name} annonce UNO !"
        self.log(self.message, player)

    def end_round(self, winner: Player) -> None:
        points = sum(
            card_points(card) for p in self.players if p is not winner for card in p.hand
        )
        winner.score += points
        self.winner = winner.id
        self.phase = "game_over" if winner.score >= 500 else "round_over"
        self.message = f"{winner.name} remporte la manche (+{points} points) !"
        self.log(self.message, winner)

    def next_round(self) -> None:
        if self.phase != "round_over":
            raise RuleError("La manche n'est pas terminée.")
        self.start_round()

    # --- IA --------------------------------------------------------------
    def best_color(self, player: Player) -> str:
        counts = {color: 0 for color in self.COLORS}
        for card in player.hand:
            if card.color in counts:
                counts[card.color] += 1
        return max(counts, key=counts.get)

    def bot_turn(self) -> None:
        if self.phase != "playing" or not self.player.is_bot:
            return
        bot = self.player
        if self.uno_pending == bot.id:
            self.call_uno(bot.id)
        playable = [c for c in bot.hand if self.can_play(c)]
        if playable:
            card = next((c for c in playable if c.color != "wild"), playable[0])
            color = card.color if card.color != "wild" else self.best_color(bot)
            self.play(bot.id, card.id, color)
        else:
            self.draw(bot.id)
            if self.must_play_or_pass and self.drawn_card:
                card = next(c for c in bot.hand if c.id == self.drawn_card)
                color = card.color if card.color != "wild" else self.best_color(bot)
                self.play(bot.id, card.id, color)
        if self.uno_pending == bot.id and self.phase == "playing":
            self.call_uno(bot.id)

    # --- sérialisation ---------------------------------------------------
    def card_label(self, card: Card) -> str:
        names = {
            "skip": "Passer",
            "reverse": "Inversion",
            "draw2": "+2",
            "wild": "Joker",
            "wild4": "+4",
        }
        return f"{names.get(card.value, card.value)} {card.color}"

    def public_state(self) -> dict:
        current = self.player
        reveal = self.phase != "playing"
        drawn = next((c for c in current.hand if c.id == self.drawn_card), None)
        return {
            "id": self.id,
            "mode": self.mode,
            "round": self.round,
            "phase": self.phase,
            "current_player": current.id,
            "current_name": current.name,
            "direction": self.direction,
            "active_color": self.active_color,
            "top_card": self.discard[-1].model_dump(),
            "draw_pile": len(self.draw_pile),
            "players": [
                {
                    "id": p.id,
                    "name": p.name,
                    "is_bot": p.is_bot,
                    "color": p.color,
                    "card_count": len(p.hand),
                    "score": p.score,
                    "hand": [c.model_dump() for c in p.hand] if reveal else None,
                }
                for p in self.players
            ],
            "hand": [c.model_dump() for c in current.hand],
            "uno_pending": self.uno_pending,
            "must_play_or_pass": self.must_play_or_pass,
            "drawn_card": self.drawn_card,
            "drawn_playable": drawn is not None and self.can_play(drawn),
            "last_draw": self.last_draw,
            "winner": self.winner,
            "message": self.message,
            "history": list(self.history),
        }
