import { describe, expect, it } from 'vitest';

import { cardPoints, face } from './cards';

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
});
