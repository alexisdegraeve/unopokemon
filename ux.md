# UX — UnoPokemon

## Direction artistique « Pokémon »
- Fond bleu nuit avec halo central, panneaux arrondis translucides.
- Couleurs signature : jaune `#ffcb05`, rouge `#ee1515`, bleu `#2a75bb`.
- Motifs Pokéball (header, dos des cartes), titre jaune avec contour sombre.
- Typographie ronde et lisible, pas de librairie UI externe (CSS pur).

## Créatures vectorielles
- Chaque carte affiche une **figurine SVG originale** de style Pokémon :
  - rouge → créature feu (flamme),
  - jaune → créature électrique (éclair),
  - vert → créature plante (feuille),
  - bleu → créature eau (aileron),
  - joker → créature étoile multicolore.
- Les figurines sont des composants SVG inline (`app-creature`), sans image externe.
- La valeur de la carte reste visible dans une pastille blanche en bas à droite.

## Cartes
- Cartes beaucoup plus grandes : main humaine `clamp(104px, 12vw, 136px)`,
  carte du centre `clamp(110px, 12vw, 150px)`.
- Ratio 3/4, bord blanc, ombre portée, léger soulèvement au survol.
- La main peut passer sur plusieurs lignes : c'est accepté.

## Disposition de la table (4 joueurs)
```
            ┌──────────────┐
            │  Joueur 3    │  (haut)
            └──────────────┘
┌──────────┐   ┌────────┐   ┌──────────┐
│ Joueur 4 │   │ Pioche │   │ Joueur 2 │
│ (gauche) │   │ + carte│   │ (droite) │
└──────────┘   └────────┘   └──────────┘
            ┌──────────────┐
            │  Joueur 1    │  (bas)
            └──────────────┘
```
- Joueur 1 en bas, 2 à droite, 3 en haut, 4 à gauche.
- Siège du joueur humain : panneau plus grand, cartes de la main grandes.
- Sièges des bots : panneaux compacts, dos de cartes miniatures.
- À 2 joueurs : joueur 1 en bas, joueur 2 en haut.
- Le joueur dont c'est le tour est surligné en jaune.

## Responsive
- ≥ 860 px : plateau + colonne « meilleurs scores ».
- < 860 px : scores au-dessus, plateau pleine largeur.
- < 640 px : table en grille 2 colonnes (haut, gauche/droite, centre, bas),
  cartes de la main `clamp(76px, 22vw, 104px)`.

## Animations
- Fin de manche : apparition « pop » + emoji rebondissant.
- Victoire : halo jaune. Défaite : animation sobre.
- Survol des cartes : translation vers le haut.

## Écrans / composants
1. **Lobby** : mode (2 joueurs / 1 joueur + 3 bots), noms, bouton « Lancer la partie ».
2. **Plateau** : sièges, pioche, défausse, main du joueur actif, bouton UNO, message.
3. **Scores** : panneau « Meilleurs scores » alimenté par SQLite.
4. **Overlays** : choix de couleur (joker), fin de manche / partie.

## Critères d'acceptation
- [ ] Les cartes affichent une figurine SVG et sont nettement plus grandes.
- [ ] Les 4 sièges sont placés bas / droite / haut / gauche.
- [ ] L'interface est utilisable de 360 px à 1440 px.
- [ ] `npm run test:ci` et `npm run build` passent.
