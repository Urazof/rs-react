// Tests for the path prefix helpers: the prefix comes from Vite's BASE_URL and is cut off pathnames.
import { describe, expect, it, vi } from 'vitest';
import { getBasename, stripBasename } from './basename.ts';

describe('basename', () => {
  it('is empty when the app is served from the root', () => {
    expect(getBasename()).toBe('');
    expect(stripBasename('/details/5')).toBe('/details/5');
  });

  it('is the BASE_URL without the trailing slash', () => {
    vi.stubEnv('BASE_URL', '/rs-react/routing/');

    expect(getBasename()).toBe('/rs-react/routing');
  });

  it.each([
    ['/rs-react/routing/details/5', '/details/5'],
    ['/rs-react/routing/', '/'],
    ['/rs-react/routing', '/'],
    ['/rs-react/routing-other/x', '/rs-react/routing-other/x'],
    ['/elsewhere', '/elsewhere'],
  ])('turns %s into %s under a prefix', (pathname, expected) => {
    vi.stubEnv('BASE_URL', '/rs-react/routing/');

    expect(stripBasename(pathname)).toBe(expected);
  });
});
