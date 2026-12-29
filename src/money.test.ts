import { describe, expect, it } from 'vitest';
import { formatCents, toCents } from './money';

describe('toCents', () => {
  it.each([
    [19.99, 1999],
    [0.1, 10],
    [109.95, 10995],
    [0, 0],
  ])('converts %d to %d cents', (price, cents) => {
    expect(toCents(price)).toBe(cents);
  });
});

describe('formatCents', () => {
  it.each([
    [0, '$0.00'],
    [5, '$0.05'],
    [1999, '$19.99'],
    [123456, '$1,234.56'],
  ])('formats %d cents as %s', (cents, text) => {
    expect(formatCents(cents)).toBe(text);
  });
});
