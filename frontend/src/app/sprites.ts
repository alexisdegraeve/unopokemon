export interface SpriteInfo {
  id: number;
  name: string;
}

/** Sprites gratuits PokeAPI : https://pokeapi.co/sprites */
export const POKEMON: Record<string, SpriteInfo> = {
  red: { id: 4, name: 'Salamèche' },
  yellow: { id: 25, name: 'Pikachu' },
  green: { id: 1, name: 'Bulbizarre' },
  blue: { id: 7, name: 'Carapuce' },
  wild: { id: 151, name: 'Mew' },
};

export const PIKACHU = 25;

const BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';

export function spriteUrl(pokemonId: number, artwork = false): string {
  const path = artwork ? `other/official-artwork/${pokemonId}.png` : `${pokemonId}.png`;
  return `${BASE}/${path}`;
}
