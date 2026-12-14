import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { WeatherCard } from './WeatherCard';

const sampleLocation = {
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  units: 'metric' as const,
  weather: { tempC: 19.7, code: 0, fetchedAt: 1700000000000 },
};

describe('WeatherCard states', () => {
  it('renders prompt message in idle state', () => {
    render(<WeatherCard state={{ status: 'idle' }} isSaved={false} onSave={vi.fn()} />);
    expect(screen.getByText(/enter a city name/iu)).toBeInTheDocument();
  });

  it('renders loading indicator in loading state', () => {
    render(<WeatherCard state={{ status: 'loading' }} isSaved={false} onSave={vi.fn()} />);
    expect(screen.getByRole('status')).toHaveTextContent(/loading weather/iu);
  });

  it('renders error alert in error state', () => {
    render(
      <WeatherCard
        state={{ status: 'error', error: 'City "Nowhere" not found' }}
        isSaved={false}
        onSave={vi.fn()}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('City "Nowhere" not found');
  });
});

describe('WeatherCard success and save action', () => {
  it('renders weather details and calls onSave when clicking Save', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(
      <WeatherCard
        state={{ status: 'success', data: sampleLocation }}
        isSaved={false}
        onSave={onSave}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.getByText('20°C')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSave).toHaveBeenCalledWith(sampleLocation);
  });

  it('disables save button when location is already saved', () => {
    render(
      <WeatherCard
        state={{ status: 'success', data: sampleLocation }}
        isSaved={true}
        onSave={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();
  });
});
