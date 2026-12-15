import { useEffect } from 'react';
import type { SavedLocation, WeatherMetrics } from '../types';
import { fetchWeather } from '../api/weather';
import { WeatherDisplay } from './WeatherDisplay';

export interface SavedLocationItemProps {
  location: SavedLocation;
  onRefresh: (id: string) => void;
  onRefreshSuccess: (id: string, weather: WeatherMetrics) => void;
  onRefreshError: (id: string, error: string) => void;
  onRemove: (id: string) => void;
}

function useLocationRefresh(
  location: SavedLocation,
  onRefreshSuccess: (id: string, weather: WeatherMetrics) => void,
  onRefreshError: (id: string, error: string) => void,
) {
  const { id, latitude, longitude, units, status } = location;

  useEffect(() => {
    if (status !== 'loading') {
      return;
    }

    const controller = new AbortController();

    async function refresh() {
      try {
        const result = await fetchWeather(latitude, longitude, units, controller.signal);
        if (controller.signal.aborted) {
          return;
        }
        if (result.ok) {
          onRefreshSuccess(id, result.data);
        } else {
          onRefreshError(id, result.error);
        }
      } catch {
        // AbortError is expected when cancelled or unmounted
      }
    }

    void refresh();

    return () => {
      controller.abort();
    };
  }, [status, id, latitude, longitude, units, onRefreshSuccess, onRefreshError]);
}

export function SavedLocationItem({
  location,
  onRefresh,
  onRefreshSuccess,
  onRefreshError,
  onRemove,
}: SavedLocationItemProps) {
  const { id, name, units, weather, status, error } = location;
  useLocationRefresh(location, onRefreshSuccess, onRefreshError);

  return (
    <li>
      <h3>{name}</h3>
      {weather ? (
        <WeatherDisplay tempC={weather.tempC} units={units} code={weather.code} />
      ) : (
        <p>No weather data</p>
      )}
      {status === 'loading' && <output>Refreshing...</output>}
      {status === 'error' && error && <p role="alert">{error}</p>}
      <button
        type="button"
        aria-label={`Refresh ${name}`}
        disabled={status === 'loading'}
        onClick={() => onRefresh(id)}
      >
        Refresh
      </button>
      <button type="button" aria-label={`Remove ${name}`} onClick={() => onRemove(id)}>
        Remove
      </button>
    </li>
  );
}
