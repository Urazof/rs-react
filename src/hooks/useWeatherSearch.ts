import { useState, useEffect, useCallback } from 'react';
import type { Units, WeatherLocation, WeatherMetrics } from '../types';
import { geocodeCity, fetchWeather } from '../api/weather';

export type LoadedWeatherLocation = WeatherLocation & {
  weather: WeatherMetrics;
};

export type WeatherSearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: LoadedWeatherLocation }
  | { status: 'error'; error: string };

interface SearchParams {
  query: string;
  units: Units;
  attempt: number;
}

async function executeSearch(
  params: SearchParams,
  signal: AbortSignal,
): Promise<WeatherSearchState> {
  const geo = await geocodeCity(params.query, signal);
  signal.throwIfAborted();
  if (!geo.ok) {
    return { status: 'error', error: geo.error };
  }

  const weather = await fetchWeather(geo.data.latitude, geo.data.longitude, params.units, signal);
  signal.throwIfAborted();
  if (!weather.ok) {
    return { status: 'error', error: weather.error };
  }

  return {
    status: 'success',
    data: {
      name: geo.data.name,
      latitude: geo.data.latitude,
      longitude: geo.data.longitude,
      units: params.units,
      weather: weather.data,
    },
  };
}

export function useWeatherSearch() {
  const [params, setParams] = useState<SearchParams | null>(null);
  const [state, setState] = useState<WeatherSearchState>({ status: 'idle' });

  const search = useCallback((query: string, units: Units) => {
    setParams((prev) => ({
      query,
      units,
      attempt: (prev?.attempt ?? 0) + 1,
    }));
  }, []);

  useEffect(() => {
    if (!params) {
      return;
    }

    const controller = new AbortController();

    async function run(currentParams: SearchParams) {
      setState({ status: 'loading' });
      try {
        const nextState = await executeSearch(currentParams, controller.signal);
        if (!controller.signal.aborted) {
          setState(nextState);
        }
      } catch {
        // executeSearch converts all non-abort failures into { status: 'error' }, so only AbortError reaches here
      }
    }

    void run(params);

    return () => {
      controller.abort();
    };
  }, [params]);

  return { state, search };
}
