# UnoPokemon

## Stack & contraintes
- Backend : FastAPI + Pydantic (`uv`), état de partie en mémoire (pas de BDD).
- Frontend : Angular 22 standalone, TypeScript strict, CSS pur (**pas d'Angular Material**).
- Pas de mockups ni de sur-architecture : garder le code court et lisible.

## Règles du jeu (strictes)
- Respecter toutes les règles officielles du **UNO** : pioche, pose par couleur/valeur, cartes spéciales (+2, Inversion, Passer, Joker, +4), pénalité si UNO non annoncé.
- Modes supportés :
  1. **2 joueurs humains** (avec WebSocket ou alternance propre).
  2. **4 joueurs** : 1 humain + 3 ordinateurs (IA simple côté backend).
- Noms des joueurs personnalisables et **scores** mis à jour à chaque manche.
- Fin de partie : afficher une **petite animation de félicitation** en cas de victoire, et une **petite animation de défaite** sinon.

## Testing (simple & économe)
- Backend : `uv run pytest` uniquement sur la logique critique (deck, coups valides, effets +2/+4/Inversion/Passer, détection de victoire, calcul des scores).
- Frontend : `npm run test:ci` minimal (1 test par écran/service clé).
- Ne pas générer de gros jeux de tests E2E ni de mocks complexes.
