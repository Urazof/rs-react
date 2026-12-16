import { describe, it, expect } from 'vitest';
import type { SavedLocation } from '../types';
import { savedLocationsReducer, isLocationSaved, parseSavedLocations } from './savedLocations';

function makeSavedLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: 'uuid-1',
    name: 'Berlin',
    latitude: 52.52,
    longitude: 13.41,
    units: 'metric',
    weather: { tempC: 20, code: 0, fetchedAt: 1700000000000 },
    status: 'success',
    ...overrides,
  };
}

describe('savedLocationsReducer ADD and REMOVE', () => {
  it('adds a new location', () => {
    const berlin = makeSavedLocation({ id: 'uuid-1' });
    expect(savedLocationsReducer([], { type: 'ADD', payload: berlin })).toEqual([berlin]);
  });

  it('ignores duplicate location with same coordinates and units', () => {
    const berlin = makeSavedLocation({ id: 'uuid-1' });
    const list = [berlin];
    const duplicate = makeSavedLocation({ id: 'uuid-2' });

    expect(savedLocationsReducer(list, { type: 'ADD', payload: duplicate })).toBe(list);
  });

  it('removes existing location by id', () => {
    const berlin = makeSavedLocation({ id: 'uuid-1' });
    const london = makeSavedLocation({
      id: 'uuid-2',
      name: 'London',
      latitude: 51.5,
      longitude: -0.12,
    });

    expect(savedLocationsReducer([berlin, london], { type: 'REMOVE', id: 'uuid-1' })).toEqual([
      london,
    ]);
  });

  it('returns same reference when removing non-existent id', () => {
    const list = [makeSavedLocation({ id: 'uuid-1' })];
    expect(savedLocationsReducer(list, { type: 'REMOVE', id: 'missing' })).toBe(list);
  });

  it('checks saved status by coordinates and units', () => {
    const berlinMetric = makeSavedLocation({ units: 'metric' });
    expect(isLocationSaved([berlinMetric], berlinMetric)).toBe(true);
    expect(
      isLocationSaved([berlinMetric], { latitude: 52.52, longitude: 13.41, units: 'imperial' }),
    ).toBe(false);
  });
});

describe('savedLocationsReducer REFRESH_START', () => {
  it('sets status to loading, clears previous error, and preserves weather', () => {
    const prevWeather = { tempC: 18, code: 2, fetchedAt: 1700000000000 };
    const initial = [
      makeSavedLocation({ status: 'error', error: 'Old error', weather: prevWeather }),
    ];

    const next = savedLocationsReducer(initial, { type: 'REFRESH_START', id: 'uuid-1' });

    expect(next[0]?.status).toBe('loading');
    expect(next[0]?.error).toBeUndefined();
    expect(next[0]?.weather).toEqual(prevWeather);
  });

  it('returns same reference if item is already loading', () => {
    const loadingList = [makeSavedLocation({ status: 'loading' })];
    expect(savedLocationsReducer(loadingList, { type: 'REFRESH_START', id: 'uuid-1' })).toBe(
      loadingList,
    );
  });

  it('returns same reference if item does not exist', () => {
    const loadingList = [makeSavedLocation({ status: 'loading' })];
    expect(savedLocationsReducer(loadingList, { type: 'REFRESH_START', id: 'unknown' })).toBe(
      loadingList,
    );
  });
});

describe('savedLocationsReducer REFRESH_SUCCESS', () => {
  it('updates weather and clears error on REFRESH_SUCCESS from loading', () => {
    const initial = [makeSavedLocation({ status: 'loading', error: 'Prev error' })];
    const newWeather = { tempC: 24.5, code: 1, fetchedAt: 1700000500000 };

    const next = savedLocationsReducer(initial, {
      type: 'REFRESH_SUCCESS',
      id: 'uuid-1',
      weather: newWeather,
    });

    expect(next[0]?.status).toBe('success');
    expect(next[0]?.weather).toEqual(newWeather);
    expect(next[0]?.error).toBeUndefined();
  });

  it('ignores REFRESH_SUCCESS when item is not in loading status', () => {
    const successList = [makeSavedLocation({ id: 'uuid-1', status: 'success' })];
    const weather = { tempC: 22, code: 0, fetchedAt: 1700000600000 };

    expect(
      savedLocationsReducer(successList, { type: 'REFRESH_SUCCESS', id: 'uuid-1', weather }),
    ).toBe(successList);
  });

  it('ignores REFRESH_SUCCESS when item was already removed', () => {
    const successList = [makeSavedLocation({ id: 'uuid-1', status: 'success' })];
    const weather = { tempC: 22, code: 0, fetchedAt: 1700000600000 };

    expect(
      savedLocationsReducer(successList, { type: 'REFRESH_SUCCESS', id: 'deleted-id', weather }),
    ).toBe(successList);
  });
});

describe('savedLocationsReducer REFRESH_ERROR', () => {
  it('sets error and keeps previous weather on REFRESH_ERROR from loading', () => {
    const prevWeather = { tempC: 19, code: 3, fetchedAt: 1700000000000 };
    const initial = [makeSavedLocation({ status: 'loading', weather: prevWeather })];

    const next = savedLocationsReducer(initial, {
      type: 'REFRESH_ERROR',
      id: 'uuid-1',
      error: 'Forecast failed',
    });

    expect(next[0]?.status).toBe('error');
    expect(next[0]?.weather).toEqual(prevWeather);
    expect(next[0]?.error).toBe('Forecast failed');
  });

  it('ignores REFRESH_ERROR when item is not in loading status', () => {
    const successList = [makeSavedLocation({ id: 'uuid-1', status: 'success' })];

    expect(
      savedLocationsReducer(successList, {
        type: 'REFRESH_ERROR',
        id: 'uuid-1',
        error: 'Network error',
      }),
    ).toBe(successList);
  });

  it('ignores REFRESH_ERROR when item was already removed', () => {
    const successList = [makeSavedLocation({ id: 'uuid-1', status: 'success' })];

    expect(
      savedLocationsReducer(successList, {
        type: 'REFRESH_ERROR',
        id: 'deleted-id',
        error: 'Network error',
      }),
    ).toBe(successList);
  });
});

describe('parseSavedLocations', () => {
  it('returns empty array when raw data is not an array', () => {
    expect(parseSavedLocations({ a: 1 })).toEqual([]);
    expect(parseSavedLocations('invalid')).toEqual([]);
    expect(parseSavedLocations(null)).toEqual([]);
  });

  it('filters out invalid entries and resets valid items to idle status without error', () => {
    const raw = [
      { id: 'bad-item', name: 'Broken' },
      {
        id: 'uuid-1',
        name: 'Berlin',
        latitude: 52.52,
        longitude: 13.41,
        units: 'metric',
        weather: { tempC: 20, code: 0, fetchedAt: 1700000000000 },
        status: 'loading',
        error: 'Previous error',
      },
    ];

    const parsed = parseSavedLocations(raw);

    expect(parsed).toEqual([
      {
        id: 'uuid-1',
        name: 'Berlin',
        latitude: 52.52,
        longitude: 13.41,
        units: 'metric',
        weather: { tempC: 20, code: 0, fetchedAt: 1700000000000 },
        status: 'idle',
        error: undefined,
      },
    ]);
  });
});
