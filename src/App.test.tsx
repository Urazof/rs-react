import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { App } from './App';

describe('App saved locations user flow', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('saves city, refreshes its weather, and removes it', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: () =>
            Promise.resolve({ results: [{ name: 'Tokyo', latitude: 35.68, longitude: 139.69 }] }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ current: { temperature_2m: 22.1, weather_code: 0 } }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ current: { temperature_2m: 26.8, weather_code: 1 } }),
        }),
    );

    render(<App />);
    const savedSection = screen.getByRole('region', { name: /saved locations/iu });
    expect(within(savedSection).getByText(/no saved locations yet/iu)).toBeInTheDocument();

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Tokyo');
    await user.click(screen.getByRole('button', { name: /search/iu }));
    await user.click(await screen.findByRole('button', { name: 'Save' }));

    expect(within(savedSection).getByText('22°C')).toBeInTheDocument();

    await user.click(within(savedSection).getByRole('button', { name: 'Refresh Tokyo' }));
    expect(await within(savedSection).findByText('27°C')).toBeInTheDocument();

    await user.click(within(savedSection).getByRole('button', { name: 'Remove Tokyo' }));
    expect(within(savedSection).getByText(/no saved locations yet/iu)).toBeInTheDocument();
  });
});

describe('App persistence across reloads', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('restores saved locations from localStorage on initial render', () => {
    window.localStorage.setItem(
      'weather-saved-locations',
      JSON.stringify([
        {
          id: 'saved-1',
          name: 'Oslo',
          latitude: 59.91,
          longitude: 10.75,
          units: 'metric',
          weather: { tempC: 11.4, code: 2, fetchedAt: 1700000000000 },
          status: 'loading',
        },
      ]),
    );

    render(<App />);
    const savedSection = screen.getByRole('region', { name: /saved locations/iu });

    expect(within(savedSection).getByRole('heading', { name: 'Oslo' })).toBeInTheDocument();
    expect(within(savedSection).getByText('11°C')).toBeInTheDocument();
    expect(within(savedSection).getByRole('button', { name: 'Refresh Oslo' })).toBeEnabled();
  });
});

describe('App ErrorBoundary recovery', () => {
  it('catches simulated crash in WeatherCard and recovers when clicking Try again', async () => {
    const user = userEvent.setup();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<App />);

    await user.click(screen.getByRole('button', { name: /simulate weather card crash/iu }));

    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/iu);
    expect(consoleSpy).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /try again/iu }));

    expect(screen.getByText(/enter a city name/iu)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});
