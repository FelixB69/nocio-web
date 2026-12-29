import { describe, expect, it } from 'vitest';
import { describeCouple } from '../couple';

describe('describeCouple', () => {
  it.each([
    [['Camille'], 'Camille'],
    [['Camille', 'Sacha'], 'Camille & Sacha'],
    [['Camille', 'Sacha', 'Noé'], 'Camille, Sacha & Noé'],
  ])('should join the names, given %j', (names, text) => {
    expect(describeCouple(names)).toBe(text);
  });
});
