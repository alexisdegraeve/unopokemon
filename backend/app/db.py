import os
import sqlite3

DB_PATH = os.getenv("DB_PATH", "unopokemon.db")


def connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.execute(
        "CREATE TABLE IF NOT EXISTS best_scores ("
        "name TEXT PRIMARY KEY, score INTEGER NOT NULL, updated_at TEXT NOT NULL)"
    )
    return conn


def init_db() -> None:
    connect().close()


def save_scores(players) -> None:
    conn = connect()
    try:
        with conn:
            for player in players:
                if player.score <= 0:
                    continue
                conn.execute(
                    "INSERT INTO best_scores (name, score, updated_at) "
                    "VALUES (?, ?, datetime('now')) "
                    "ON CONFLICT(name) DO UPDATE SET "
                    "score = MAX(score, excluded.score), "
                    "updated_at = CASE WHEN excluded.score > score "
                    "THEN excluded.updated_at ELSE updated_at END",
                    (player.name, player.score),
                )
    finally:
        conn.close()


def best_scores(limit: int = 10) -> list[dict]:
    conn = connect()
    try:
        rows = conn.execute(
            "SELECT name, score, updated_at FROM best_scores "
            "ORDER BY score DESC, name LIMIT ?",
            (max(1, min(limit, 50)),),
        ).fetchall()
    finally:
        conn.close()
    return [{"name": r[0], "score": r[1], "updated_at": r[2]} for r in rows]
