import type { LoadedWeatherLocation, WeatherSearchState } from '../hooks/useWeatherSearch';
import { WeatherDisplay } from './WeatherDisplay';

export interface WeatherCardProps {
  state: WeatherSearchState;
  isSaved: boolean;
  onSave: (location: LoadedWeatherLocation) => void;
  shouldCrash?: boolean;
}

export function WeatherCard({ state, isSaved, onSave, shouldCrash = false }: WeatherCardProps) {
  if (shouldCrash) {
    throw new Error('Simulated WeatherCard render error');
  }

  if (state.status === 'idle') {
    return <p>Enter a city name above to check the current weather.</p>;
  }

  if (state.status === 'loading') {
    return <output>Loading weather...</output>;
  }

  if (state.status === 'error') {
    return <p role="alert">{state.error}</p>;
  }

  const { name, units, weather } = state.data;

  return (
    <article aria-label={`Weather in ${name}`}>
      <h2>{name}</h2>
      <WeatherDisplay tempC={weather.tempC} units={units} code={weather.code} />
      <button type="button" disabled={isSaved} onClick={() => onSave(state.data)}>
        {isSaved ? 'Saved' : 'Save'}
      </button>
    </article>
  );
}
