import type { SavedLocation, WeatherLocation } from '../types';

export type SavedLocationsAction =
  | { type: 'ADD'; payload: SavedLocation }
  | { type: 'REMOVE'; id: string };

export function isLocationSaved(
  locations: readonly SavedLocation[],
  target: Pick<WeatherLocation, 'latitude' | 'longitude' | 'units'>,
): boolean {
  return locations.some(
    (item) =>
      item.latitude === target.latitude &&
      item.longitude === target.longitude &&
      item.units === target.units,
  );
}

export function savedLocationsReducer(
  state: readonly SavedLocation[],
  action: SavedLocationsAction,
): readonly SavedLocation[] {
  switch (action.type) {
    case 'ADD': {
      if (isLocationSaved(state, action.payload)) {
        return state;
      }
      return [...state, action.payload];
    }
    case 'REMOVE': {
      const next = state.filter((item) => item.id !== action.id);
      return next.length === state.length ? state : next;
    }
  }
}
