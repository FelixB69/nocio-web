import { describe, expect, it } from 'vitest';
import { drawSymbol } from '../symbol';

describe('drawSymbol', () => {
  it('should match the art direction, given twelve seats', () => {
    const { viewBox, seats } = drawSymbol(12);

    expect(viewBox).toBe('-68.11 -68.11 136.22 136.22');
    expect(seats).toHaveLength(12);
    expect(seats[0]).toBe(
      'M-9.22 -34.4C-2.47 -36.2 0.36 -47.73 -2.16 -57.15C-4.18 -64.68 -10.27 -67.76 -17.63 -65.79C-24.99 -63.82 -28.72 -58.11 -26.7 -50.57C-24.18 -41.16 -15.96 -32.59 -9.22 -34.4Z',
    );
  });

  it('should move the seats apart, given a wider centre than the natural one', () => {
    const { viewBox, seats } = drawSymbol(4, 32);

    expect(viewBox).toBe('-64.5 -64.5 129 129');
    expect(seats[0]).toMatch(/^M-22\.63 -22\.63C/);
  });

  it('should keep the natural centre, given a table already wide enough', () => {
    expect(drawSymbol(12, 32)).toEqual(drawSymbol(12));
  });
});
