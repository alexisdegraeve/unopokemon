from typing import Literal

from pydantic import BaseModel, Field

Color = Literal["red", "yellow", "green", "blue"]
CardColor = Literal["red", "yellow", "green", "blue", "wild"]


class Card(BaseModel):
    id: str
    color: CardColor
    value: str


class CreateGame(BaseModel):
    mode: Literal["duo", "bots"] = "duo"
    names: list[str] = Field(default_factory=list)


class PlayCard(BaseModel):
    player_id: str
    card_id: str
    color: Color | None = None
    uno: bool = False


class PlayerId(BaseModel):
    player_id: str
