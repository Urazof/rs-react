import type { SavedLocation, WeatherMetrics } from '../types';
import { SavedLocationItem } from './SavedLocationItem';

export interface SavedLocationsProps {
  locations: readonly SavedLocation[];
  onRefresh: (id: string) => void;
  onRefreshSuccess: (id: string, weather: WeatherMetrics) => void;
  onRefreshError: (id: string, error: string) => void;
  onRemove: (id: string) => void;
}

export function SavedLocations({
  locations,
  onRefresh,
  onRefreshSuccess,
  onRefreshError,
  onRemove,
}: SavedLocationsProps) {
  return (
    <section aria-labelledby="saved-locations-heading">
      <h2 id="saved-locations-heading">Saved Locations</h2>
      {locations.length === 0 ? (
        <p>No saved locations yet.</p>
      ) : (
        <ul>
          {locations.map((location) => (
            <SavedLocationItem
              key={location.id}
              location={location}
              onRefresh={onRefresh}
              onRefreshSuccess={onRefreshSuccess}
              onRefreshError={onRefreshError}
              onRemove={onRemove}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
