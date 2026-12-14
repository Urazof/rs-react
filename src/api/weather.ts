import type { Units, WeatherMetrics } from '../types';

export interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

interface OpenMeteoGeocodingResponse {
  results?: Array<{
    name?: string;
    latitude?: number;
    longitude?: number;
  }>;
}

interface OpenMeteoForecastResponse {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
  };
}

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError'
  );
}

export async function geocodeCity(
  query: string,
  signal?: AbortSignal,
): Promise<ApiResult<GeocodingResult>> {
  const params = new URLSearchParams({
    name: query,
    count: '1',
    language: 'en',
    format: 'json',
  });

  try {
    const response = await fetch(`${GEOCODING_URL}?${params.toString()}`, { signal });
    if (!response.ok) {
      return { ok: false, error: 'Unable to search for city right now' };
    }

    const json = (await response.json()) as OpenMeteoGeocodingResponse;
    const first = json.results?.[0];

    if (
      !first ||
      typeof first.name !== 'string' ||
      typeof first.latitude !== 'number' ||
      typeof first.longitude !== 'number'
    ) {
      return { ok: false, error: `City "${query}" not found` };
    }

    return {
      ok: true,
      data: {
        name: first.name,
        latitude: first.latitude,
        longitude: first.longitude,
      },
    };
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }
    return { ok: false, error: 'Unable to search for city. Check your connection' };
  }
}

export async function fetchWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal?: AbortSignal,
): Promise<ApiResult<WeatherMetrics>> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
  });

  if (units === 'imperial') {
    params.set('temperature_unit', 'fahrenheit');
  }

  try {
    const response = await fetch(`${FORECAST_URL}?${params.toString()}`, { signal });
    if (!response.ok) {
      return { ok: false, error: 'Unable to load weather forecast right now' };
    }

    const json = (await response.json()) as OpenMeteoForecastResponse;
    const current = json.current;

    if (
      !current ||
      typeof current.temperature_2m !== 'number' ||
      typeof current.weather_code !== 'number'
    ) {
      return { ok: false, error: 'Unable to load weather forecast right now' };
    }

    return {
      ok: true,
      data: {
        tempC: current.temperature_2m,
        code: current.weather_code,
        fetchedAt: Date.now(),
      },
    };
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }
    return { ok: false, error: 'Unable to load weather forecast. Check your connection' };
  }
}
