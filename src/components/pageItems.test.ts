// Tests for the pagination window: which pages are shown and where the gaps are.
import { describe, expect, it } from 'vitest';
import { getPageItems } from './pageItems.ts';

// Turns the items into a readable string, e.g. "1 ... 19 20 21 ... 42".
function show(current: number, total: number): string {
  return getPageItems(current, total)
    .map((item) => ('page' in item ? String(item.page) : '...'))
    .join(' ');
}

describe('getPageItems', () => {
  it.each([
    [1, 1, '1'],
    [2, 5, '1 2 3 4 5'],
    [4, 7, '1 2 3 4 5 6 7'],
  ])('shows every page when there are few (page %i of %i)', (current, total, expected) => {
    expect(show(current, total)).toBe(expected);
  });

  it.each([
    [1, 42, '1 2 ... 42'],
    [2, 42, '1 2 3 ... 42'],
    [3, 42, '1 2 3 4 ... 42'],
    [20, 42, '1 ... 19 20 21 ... 42'],
    [40, 42, '1 ... 39 40 41 42'],
    [42, 42, '1 ... 41 42'],
  ])('keeps first, last and neighbours of page %i of %i', (current, total, expected) => {
    expect(show(current, total)).toBe(expected);
  });

  it('shows a single hidden page instead of a gap', () => {
    expect(show(4, 8)).toBe('1 2 3 4 5 ... 8');
    expect(show(5, 8)).toBe('1 ... 4 5 6 7 8');
  });

  it('records which page each gap follows', () => {
    const gaps = getPageItems(20, 42).filter((item) => 'gapAfter' in item);

    expect(gaps).toEqual([{ gapAfter: 1 }, { gapAfter: 21 }]);
  });
});
