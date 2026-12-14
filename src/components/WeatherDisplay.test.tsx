import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { WeatherDisplay } from './WeatherDisplay';

describe('WeatherDisplay', () => {
  it('renders rounded temperature in Celsius and weather description for metric units', () => {
    render(<WeatherDisplay tempC={21.6} units="metric" code={0} />);

    expect(screen.getByText('22°C')).toBeInTheDocument();
    expect(screen.getByText(/clear sky/iu)).toBeInTheDocument();
  });

  it('renders temperature in Fahrenheit for imperial units', () => {
    render(<WeatherDisplay tempC={72.2} units="imperial" code={2} />);

    expect(screen.getByText('72°F')).toBeInTheDocument();
    expect(screen.getByText(/partly cloudy/iu)).toBeInTheDocument();
  });

  it('renders fallback description and WMO code tooltip for unknown weather code', () => {
    render(<WeatherDisplay tempC={15} units="metric" code={999} />);

    expect(screen.getByText('15°C')).toBeInTheDocument();
    const description = screen.getByText(/unknown weather/iu);
    expect(description).toBeInTheDocument();
    expect(description).toHaveAttribute('title', 'WMO code: 999');
  });
});
