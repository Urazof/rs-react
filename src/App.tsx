/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useState, useCallback } from 'react';
import type { SavedLocation, WeatherMetrics } from './types';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { SavedLocations } from './components/SavedLocations';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useWeatherSearch, type LoadedWeatherLocation } from './hooks/useWeatherSearch';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  savedLocationsReducer,
  isLocationSaved,
  parseSavedLocations,
  type SavedLocationsAction,
} from './state/savedLocations';

const SAVED_LOCATIONS_KEY = 'weather-saved-locations';
const EMPTY_LOCATIONS: readonly SavedLocation[] = [];

function useSavedLocations() {
  const [locations, setLocations] = useLocalStorage<readonly SavedLocation[]>(
    SAVED_LOCATIONS_KEY,
    EMPTY_LOCATIONS,
    parseSavedLocations,
  );

  const dispatch = useCallback(
    (action: SavedLocationsAction) => {
      setLocations((prev) => savedLocationsReducer(prev, action));
    },
    [setLocations],
  );

  const save = useCallback(
    (location: LoadedWeatherLocation) => {
      dispatch({
        type: 'ADD',
        payload: { ...location, id: crypto.randomUUID(), status: 'success' },
      });
    },
    [dispatch],
  );

  const remove = useCallback((id: string) => dispatch({ type: 'REMOVE', id }), [dispatch]);
  const refresh = useCallback((id: string) => dispatch({ type: 'REFRESH_START', id }), [dispatch]);
  const refreshSuccess = useCallback(
    (id: string, weather: WeatherMetrics) => dispatch({ type: 'REFRESH_SUCCESS', id, weather }),
    [dispatch],
  );
  const refreshError = useCallback(
    (id: string, error: string) => dispatch({ type: 'REFRESH_ERROR', id, error }),
    [dispatch],
  );

  return { locations, save, remove, refresh, refreshSuccess, refreshError };
}

export function App() {
  const { state, search } = useWeatherSearch();
  const { locations, save, remove, refresh, refreshSuccess, refreshError } = useSavedLocations();
  const [simulateCrash, setSimulateCrash] = useState(false);

  const handleResetCrash = useCallback(() => {
    setSimulateCrash(false);
  }, []);

  const currentIsSaved =
    state.status === 'success' ? isLocationSaved(locations, state.data) : false;

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={search} isLoading={state.status === 'loading'} />
      <ErrorBoundary onReset={handleResetCrash}>
        <WeatherCard
          state={state}
          isSaved={currentIsSaved}
          onSave={save}
          shouldCrash={simulateCrash}
        />
      </ErrorBoundary>
      <SavedLocations
        locations={locations}
        onRefresh={refresh}
        onRefreshSuccess={refreshSuccess}
        onRefreshError={refreshError}
        onRemove={remove}
      />
      <footer>
        <button type="button" onClick={() => setSimulateCrash(true)}>
          Simulate weather card crash
        </button>
      </footer>
    </main>
  );
}
