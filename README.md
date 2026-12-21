# ⚡ UnoPokemon

Jeu de cartes **UNO** revisité dans l'univers **Pokémon**, avec mode 2 joueurs humains ou 1 humain contre 3 ordinateurs, noms personnalisés, scores et animations de fin de partie.

## Stack

- **Backend** : Python, FastAPI, Pydantic, Pytest (`uv`).
- **Frontend** : Angular 22, TypeScript strict, CSS personnalisé (`npm`, sans Angular Material).
- **Temps réel** : WebSocket FastAPI (parties à 2 humains et mise à jour des tours).

## Fonctionnalités

- Règles complètes du UNO (couleurs, chiffres, +2, Inversion, Passer, Joker, +4, annonce UNO).
- Modes de jeu : **2 joueurs humains** ou **4 joueurs (1 humain + 3 bots)**.
- Saisie des noms et tableau des scores.
- Animations simples de félicitation (victoire) et de défaite en fin de partie.

## Démarrage local

```bash
# Backend
cd backend
uv sync
uv run uvicorn app.main:app --reload --port 8000

# Frontend (proxy /api vers localhost:8000)
cd frontend
npm install
npm start
```

## Docker

```bash
docker compose up --build
# Frontend : http://localhost:4200
# API      : http://localhost:8000/docs
```

Les meilleurs scores sont persistés en SQLite (volume `uno-data`, table `best_scores`).

## Tests

```bash
cd backend && uv run pytest
cd frontend && npm run test:ci
```
