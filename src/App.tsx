/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useReducer, useCallback } from 'react';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { SavedLocations } from './components/SavedLocations';
import { useWeatherSearch, type LoadedWeatherLocation } from './hooks/useWeatherSearch';
import { savedLocationsReducer, isLocationSaved } from './state/savedLocations';

export function App() {
  const { state, search } = useWeatherSearch();
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, []);

  const handleSave = useCallback((location: LoadedWeatherLocation) => {
    dispatch({
      type: 'ADD',
      payload: {
        ...location,
        id: crypto.randomUUID(),
        status: 'success',
      },
    });
  }, []);

  const handleRemove = useCallback((id: string) => {
    dispatch({ type: 'REMOVE', id });
  }, []);

  const currentIsSaved =
    state.status === 'success' ? isLocationSaved(savedLocations, state.data) : false;

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={search} isLoading={state.status === 'loading'} />
      <WeatherCard state={state} isSaved={currentIsSaved} onSave={handleSave} />
      <SavedLocations locations={savedLocations} onRemove={handleRemove} />
    </main>
  );
}
