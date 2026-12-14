import type { SavedLocation } from '../types';
import { SavedLocationItem } from './SavedLocationItem';

export interface SavedLocationsProps {
  locations: readonly SavedLocation[];
  onRemove: (id: string) => void;
}

export function SavedLocations({ locations, onRemove }: SavedLocationsProps) {
  return (
    <section aria-labelledby="saved-locations-heading">
      <h2 id="saved-locations-heading">Saved Locations</h2>
      {locations.length === 0 ? (
        <p>No saved locations yet.</p>
      ) : (
        <ul>
          {locations.map((location) => (
            <SavedLocationItem key={location.id} location={location} onRemove={onRemove} />
          ))}
        </ul>
      )}
    </section>
  );
}
