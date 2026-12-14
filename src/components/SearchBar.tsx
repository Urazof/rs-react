import { useState, type SubmitEvent, type ChangeEvent } from 'react';
import type { Units } from '../types';

export interface SearchBarProps {
  onSearch: (query: string, units: Units) => void;
  isLoading?: boolean;
}

function isUnits(value: string): value is Units {
  return value === 'metric' || value === 'imperial';
}

interface CityInputProps {
  value: string;
  showError: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

function CityInput({ value, showError, onChange }: CityInputProps) {
  return (
    <div>
      <label htmlFor="city-search-input">City</label>
      <input
        id="city-search-input"
        type="text"
        value={value}
        onChange={onChange}
        placeholder="Enter city name..."
        aria-invalid={showError}
        aria-describedby={showError ? 'city-search-error' : undefined}
      />
    </div>
  );
}

interface UnitsSelectProps {
  value: Units;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
}

function UnitsSelect({ value, onChange }: UnitsSelectProps) {
  return (
    <div>
      <label htmlFor="units-select">Units</label>
      <select id="units-select" value={value} onChange={onChange}>
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>
    </div>
  );
}

export function SearchBar({ onSearch, isLoading = false }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [showError, setShowError] = useState(false);

  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
    setShowError(false);
  };

  const handleUnitsChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const { value } = event.target;
    if (isUnits(value)) {
      setUnits(value);
    }
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) {
      return;
    }

    const trimmedQuery = query.trim();
    if (!trimmedQuery) {
      setShowError(true);
      return;
    }

    setShowError(false);
    onSearch(trimmedQuery, units);
  };

  return (
    <form onSubmit={handleSubmit} aria-label="Weather search">
      <CityInput value={query} showError={showError} onChange={handleQueryChange} />
      <UnitsSelect value={units} onChange={handleUnitsChange} />
      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Searching...' : 'Search'}
      </button>
      {showError && (
        <p id="city-search-error" role="alert">
          Please enter a city name
        </p>
      )}
    </form>
  );
}
