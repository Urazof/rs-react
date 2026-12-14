import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { App } from './App';

describe('App weather search flow', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('searches for a city and displays current weather', async () => {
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
        }),
    );

    render(<App />);
    expect(screen.getByText(/enter a city name/iu)).toBeInTheDocument();

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Tokyo');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByRole('heading', { name: 'Tokyo' })).toBeInTheDocument();
    expect(screen.getByText('22°C')).toBeInTheDocument();
    expect(screen.getByText(/clear sky/iu)).toBeInTheDocument();
  });
});
