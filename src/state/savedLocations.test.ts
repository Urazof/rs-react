import { describe, it, expect } from 'vitest';
import type { SavedLocation } from '../types';
import { savedLocationsReducer, isLocationSaved } from './savedLocations';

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

describe('savedLocationsReducer ADD', () => {
  it('adds a new location to the list', () => {
    const berlin = makeSavedLocation();
    const next = savedLocationsReducer([], { type: 'ADD', payload: berlin });

    expect(next).toEqual([berlin]);
  });

  it('ignores duplicate location with same coordinates and units', () => {
    const berlin = makeSavedLocation({ id: 'uuid-1' });
    const duplicate = makeSavedLocation({ id: 'uuid-2' });
    const initial = [berlin];

    const next = savedLocationsReducer(initial, { type: 'ADD', payload: duplicate });

    expect(next).toBe(initial);
    expect(next).toHaveLength(1);
  });
});

describe('savedLocationsReducer REMOVE and selector', () => {
  it('removes location by id', () => {
    const berlin = makeSavedLocation({ id: 'uuid-1' });
    const london = makeSavedLocation({
      id: 'uuid-2',
      name: 'London',
      latitude: 51.5,
      longitude: -0.12,
    });

    const next = savedLocationsReducer([berlin, london], { type: 'REMOVE', id: 'uuid-1' });

    expect(next).toEqual([london]);
  });

  it('returns unchanged list when removing non-existent id', () => {
    const berlin = makeSavedLocation({ id: 'uuid-1' });
    const initial = [berlin];

    const next = savedLocationsReducer(initial, { type: 'REMOVE', id: 'missing-id' });

    expect(next).toBe(initial);
  });

  it('detects saved status by coordinates and units', () => {
    const berlinMetric = makeSavedLocation({ units: 'metric' });

    expect(isLocationSaved([berlinMetric], berlinMetric)).toBe(true);
    expect(
      isLocationSaved([berlinMetric], {
        latitude: 52.52,
        longitude: 13.41,
        units: 'imperial',
      }),
    ).toBe(false);
  });
});
