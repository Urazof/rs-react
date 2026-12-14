import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { WeatherCard } from './WeatherCard';

describe('WeatherCard', () => {
  it('renders prompt message in idle state', () => {
    render(<WeatherCard state={{ status: 'idle' }} />);
    expect(screen.getByText(/enter a city name/iu)).toBeInTheDocument();
  });

  it('renders loading indicator in loading state', () => {
    render(<WeatherCard state={{ status: 'loading' }} />);
    expect(screen.getByRole('status')).toHaveTextContent(/loading weather/iu);
  });

  it('renders error alert in error state', () => {
    render(<WeatherCard state={{ status: 'error', error: 'City "Nowhere" not found' }} />);
    expect(screen.getByRole('alert')).toHaveTextContent('City "Nowhere" not found');
  });

  it('renders city name and weather details in success state', () => {
    render(
      <WeatherCard
        state={{
          status: 'success',
          data: {
            name: 'Berlin',
            latitude: 52.52,
            longitude: 13.41,
            units: 'metric',
            weather: { tempC: 19.7, code: 0, fetchedAt: 1700000000000 },
          },
        }}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.getByText('20°C')).toBeInTheDocument();
    expect(screen.getByText(/clear sky/iu)).toBeInTheDocument();
  });
});
