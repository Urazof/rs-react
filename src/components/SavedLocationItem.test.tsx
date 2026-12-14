import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import type { SavedLocation } from '../types';
import { SavedLocationItem } from './SavedLocationItem';

const baseLocation: SavedLocation = {
  id: 'loc-1',
  name: 'Paris',
  latitude: 48.85,
  longitude: 2.35,
  units: 'metric',
  weather: { tempC: 18.2, code: 1, fetchedAt: 1700000000000 },
  status: 'success',
};

describe('SavedLocationItem', () => {
  it('renders city name, weather details, and calls onRemove with id', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();

    render(<SavedLocationItem location={baseLocation} onRemove={onRemove} />);

    expect(screen.getByRole('heading', { name: 'Paris' })).toBeInTheDocument();
    expect(screen.getByText('18°C')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove Paris' }));
    expect(onRemove).toHaveBeenCalledWith('loc-1');
  });

  it('renders fallback message when weather data is missing', () => {
    const withoutWeather: SavedLocation = {
      ...baseLocation,
      weather: undefined,
      status: 'idle',
    };

    render(<SavedLocationItem location={withoutWeather} onRemove={vi.fn()} />);

    expect(screen.getByText('No weather data')).toBeInTheDocument();
  });
});
