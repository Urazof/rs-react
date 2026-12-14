/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { useWeatherSearch } from './hooks/useWeatherSearch';

export function App() {
  const { state, search } = useWeatherSearch();

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={search} isLoading={state.status === 'loading'} />
      <WeatherCard state={state} />
    </main>
  );
}
