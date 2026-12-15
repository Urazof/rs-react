import type { SavedLocation, WeatherLocation, WeatherMetrics } from '../types';

export type SavedLocationsAction =
  | { type: 'ADD'; payload: SavedLocation }
  | { type: 'REMOVE'; id: string }
  | { type: 'REFRESH_START'; id: string }
  | { type: 'REFRESH_SUCCESS'; id: string; weather: WeatherMetrics }
  | { type: 'REFRESH_ERROR'; id: string; error: string };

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

function handleRefreshStart(state: readonly SavedLocation[], id: string): readonly SavedLocation[] {
  const target = state.find((item) => item.id === id);
  if (!target || target.status === 'loading') {
    return state;
  }
  return state.map((item) =>
    item.id === id ? { ...item, status: 'loading', error: undefined } : item,
  );
}

function handleRefreshSuccess(
  state: readonly SavedLocation[],
  id: string,
  weather: WeatherMetrics,
): readonly SavedLocation[] {
  const target = state.find((item) => item.id === id);
  if (!target || target.status !== 'loading') {
    return state;
  }
  return state.map((item) =>
    item.id === id ? { ...item, status: 'success', weather, error: undefined } : item,
  );
}

function handleRefreshError(
  state: readonly SavedLocation[],
  id: string,
  error: string,
): readonly SavedLocation[] {
  const target = state.find((item) => item.id === id);
  if (!target || target.status !== 'loading') {
    return state;
  }
  return state.map((item) => (item.id === id ? { ...item, status: 'error', error } : item));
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
    case 'REFRESH_START':
      return handleRefreshStart(state, action.id);
    case 'REFRESH_SUCCESS':
      return handleRefreshSuccess(state, action.id, action.weather);
    case 'REFRESH_ERROR':
      return handleRefreshError(state, action.id, action.error);
  }
}
