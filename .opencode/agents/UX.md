# UnoPokemon

## Direction visuelle
- S'inspirer du design de **Pokémon** avec des **figurines vectorielles (SVG) simples et reconnaissables** (formes arrondies, contours nets, aplats de couleurs vives).
- Pas de surcharge visuelle : les cartes doivent rester lisibles immédiatement (couleur + chiffre/icône en grand).

## Palette (couleurs UNO)
- **Feu (Rouge)** : `#E3350D`
- **Eau (Bleu)** : `#1E88E5`
- **Plante (Vert)** : `#43A047`
- **Électrik (Jaune)** : `#FDD835`
- **Joker / Spécial** : `#263238` (fond sombre + accent multicolore)

## Composants & écrans
- **Lobby** : choix du mode (2 humains / 1 humain vs 3 bots), saisie des noms, bouton Jouer.
- **Plateau** : pioche et défausse au centre, adversaires en haut/côtés avec leur nombre de cartes et score, main du joueur en bas.
- **Bouton UNO** : visible et contrasté dès qu'il ne reste que 2 cartes à jouer.

## Animations & retours
- Transition fluide (CSS uniquement) lors de la pose ou pioche d'une carte.
- **Victoire** : courte animation de félicitation (confettis légers / rebond de la figurine gagnante).
- **Défaite** : courte animation douce (secousse légère / figurine découragée) + bouton Rejouer.
