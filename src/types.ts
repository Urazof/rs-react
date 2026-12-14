export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface WeatherMetrics {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface WeatherLocation {
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherMetrics;
}

export interface SavedLocation extends WeatherLocation {
  id: string;
  status: Status;
  error?: string;
}
