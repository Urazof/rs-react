import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

function parseCount(raw: unknown): number {
  return typeof raw === 'object' && raw !== null && 'count' in raw && typeof raw.count === 'number'
    ? raw.count
    : 0;
}

describe('useLocalStorage basic read and write', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns initialValue when key is missing in localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('missing-key', ['default']));
    expect(result.current[0]).toEqual(['default']);
  });

  it('persists updated state to localStorage on value and functional updates', () => {
    const { result } = renderHook(() => useLocalStorage('items-key', ['a']));

    act(() => {
      result.current[1]((prev) => [...prev, 'b']);
    });

    expect(result.current[0]).toEqual(['a', 'b']);
    expect(window.localStorage.getItem('items-key')).toBe('["a","b"]');
  });

  it('keeps setValue reference stable across re-renders', () => {
    const { result, rerender } = renderHook(() => useLocalStorage('stable-key', 0));
    const initialSetter = result.current[1];

    act(() => {
      result.current[1](1);
    });
    rerender();

    expect(result.current[1]).toBe(initialSetter);
  });
});

describe('useLocalStorage error resilience and custom parser', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('falls back to initialValue when stored JSON is malformed', () => {
    window.localStorage.setItem('broken-json', '{not valid json');

    const { result } = renderHook(() => useLocalStorage('broken-json', 'fallback'));
    expect(result.current[0]).toBe('fallback');
  });

  it('transforms parsed value via custom parse function', () => {
    window.localStorage.setItem('parsed-key', JSON.stringify({ count: 5 }));

    const { result } = renderHook(() => useLocalStorage('parsed-key', 0, parseCount));
    expect(result.current[0]).toBe(5);
  });
});
