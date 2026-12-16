import { useState, useCallback } from 'react';

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  parse?: (raw: unknown) => T,
): [T, (updater: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item === null) {
        return initialValue;
      }
      const parsed: unknown = JSON.parse(item);
      return parse ? parse(parsed) : (parsed as T);
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const next = typeof updater === 'function' ? (updater as (prev: T) => T)(prev) : updater;
        if (next === prev) {
          return prev;
        }
        try {
          window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // Ignore storage quota or security errors so the console stays clean
        }
        return next;
      });
    },
    [key],
  );

  return [storedValue, setValue];
}
