import { describe, expect, it } from 'vitest';

import { cardPoints, face, seatOf } from './cards';

describe('cards', () => {
  it('affiche les symboles des cartes spéciales', () => {
    expect(face({ id: '1', color: 'red', value: 'skip' })).toBe('🚫');
    expect(face({ id: '2', color: 'wild', value: 'wild4' })).toBe('+4');
    expect(face({ id: '3', color: 'blue', value: '7' })).toBe('7');
  });

  it('calcule les points UNO', () => {
    expect(cardPoints({ id: '1', color: 'red', value: '7' })).toBe(7);
    expect(cardPoints({ id: '2', color: 'red', value: 'draw2' })).toBe(20);
    expect(cardPoints({ id: '3', color: 'wild', value: 'wild4' })).toBe(50);
  });

  it('place les joueurs autour de la table', () => {
    expect(seatOf(0, 4)).toBe('bottom');
    expect(seatOf(1, 4)).toBe('right');
    expect(seatOf(2, 4)).toBe('top');
    expect(seatOf(3, 4)).toBe('left');
    expect(seatOf(1, 2)).toBe('top');
  });
});
