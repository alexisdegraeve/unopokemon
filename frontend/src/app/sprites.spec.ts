import { describe, expect, it } from 'vitest';

import { POKEMON, spriteUrl } from './sprites';

describe('sprites PokeAPI', () => {
  it('associe chaque couleur à un Pokémon', () => {
    expect(POKEMON['yellow'].name).toBe('Pikachu');
    expect(POKEMON['red'].id).toBe(4);
  });

  it('construit les URLs sprites et artwork', () => {
    expect(spriteUrl(25)).toContain('/pokemon/25.png');
    expect(spriteUrl(25, true)).toContain('/official-artwork/25.png');
  });
});
