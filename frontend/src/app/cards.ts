import { Card } from './models';

const FACES: Record<string, string> = {
  skip: '🚫',
  reverse: '🔄',
  draw2: '+2',
  wild: '🌈',
  wild4: '+4',
};

const COLOR_NAMES: Record<string, string> = {
  red: 'Rouge',
  yellow: 'Jaune',
  green: 'Vert',
  blue: 'Bleu',
  wild: 'Joker',
};

export function face(card: Card): string {
  return FACES[card.value] ?? card.value;
}

export function cardPoints(card: Card): number {
  if (card.color === 'wild') return 50;
  if (['skip', 'reverse', 'draw2'].includes(card.value)) return 20;
  return Number(card.value);
}

export function colorName(color: string): string {
  return COLOR_NAMES[color] ?? color;
}

const SEATS = ['bottom', 'right', 'top', 'left'] as const;
export type Seat = (typeof SEATS)[number];

/** Place les joueurs autour de la table : bas, droite, haut, gauche. */
export function seatOf(index: number, count: number): Seat {
  if (count === 2) return index === 0 ? 'bottom' : 'top';
  return SEATS[index % SEATS.length];
}
