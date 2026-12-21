# ⚡ UnoPokemon

A Pokémon-themed UNO card game developed with AI assistance, featuring an **Angular 22** frontend and a **FastAPI** backend.

## Architecture
- **Frontend:** Angular 22 (Signals, zoneless / `OnPush`, card table UI)
- **Backend:** FastAPI (game state validation, deck/turn rules, WebSockets / AI opponent)

## Planned Features
- [ ] Core UNO mechanics (color/value matching, draw/skip/reverse)
- [ ] Pokémon-inspired cards, types, and special effects
- [ ] Server-authoritative game engine & AI opponent via FastAPI
- [ ] Real-time multiplayer or lobby support

## Getting Started

### Backend (FastAPI)
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install fastapi uvicorn
uvicorn app.main:app --reload
