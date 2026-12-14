import type { SavedLocation } from '../types';
import { WeatherDisplay } from './WeatherDisplay';

export interface SavedLocationItemProps {
  location: SavedLocation;
  onRemove: (id: string) => void;
}

export function SavedLocationItem({ location, onRemove }: SavedLocationItemProps) {
  const { id, name, units, weather } = location;

  return (
    <li>
      <h3>{name}</h3>
      {weather ? (
        <WeatherDisplay tempC={weather.tempC} units={units} code={weather.code} />
      ) : (
        <p>No weather data</p>
      )}
      <button type="button" aria-label={`Remove ${name}`} onClick={() => onRemove(id)}>
        Remove
      </button>
    </li>
  );
}
