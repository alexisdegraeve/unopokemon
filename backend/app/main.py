import uuid
from collections.abc import Callable
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .db import best_scores, init_db, save_scores
from .game import Game, RuleError
from .models import CreateGame, PlayCard, PlayerId


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="UnoPokemon API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

GAMES: dict[str, Game] = {}


def get_game(game_id: str) -> Game:
    game = GAMES.get(game_id)
    if game is None:
        raise HTTPException(status_code=404, detail="Partie inconnue.")
    return game


def finish(game: Game) -> dict:
    save_scores(game.players)
    return game.public_state()


def bot_action(game: Game) -> None:
    if game.phase != "playing" or not game.player.is_bot:
        raise RuleError("Ce n'est pas au tour d'un bot.")
    game.bot_turn()


def act(game_id: str, action: Callable[[Game], None]) -> dict:
    game = get_game(game_id)
    try:
        action(game)
    except RuleError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return finish(game)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/api/scores")
def scores(limit: int = 10) -> list[dict]:
    return best_scores(limit)


@app.post("/api/games")
def create_game(payload: CreateGame) -> dict:
    game = Game(uuid.uuid4().hex[:10], payload.mode, payload.names)
    GAMES[game.id] = game
    return finish(game)


@app.get("/api/games/{game_id}")
def read_game(game_id: str) -> dict:
    return get_game(game_id).public_state()


@app.post("/api/games/{game_id}/play")
def play_card(game_id: str, payload: PlayCard) -> dict:
    return act(
        game_id,
        lambda g: g.play(payload.player_id, payload.card_id, payload.color, payload.uno),
    )


@app.post("/api/games/{game_id}/draw")
def draw_card(game_id: str, payload: PlayerId) -> dict:
    return act(game_id, lambda g: g.draw(payload.player_id))


@app.post("/api/games/{game_id}/pass")
def pass_turn(game_id: str, payload: PlayerId) -> dict:
    return act(game_id, lambda g: g.pass_turn(payload.player_id))


@app.post("/api/games/{game_id}/uno")
def call_uno(game_id: str, payload: PlayerId) -> dict:
    return act(game_id, lambda g: g.call_uno(payload.player_id))


@app.post("/api/games/{game_id}/bot")
def bot_step(game_id: str) -> dict:
    """Joue un seul tour de bot : le frontend enchaîne avec un petit délai."""
    return act(game_id, bot_action)


@app.post("/api/games/{game_id}/next-round")
def next_round(game_id: str) -> dict:
    return act(game_id, lambda g: g.next_round())
