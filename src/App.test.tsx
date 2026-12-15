import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { App } from './App';

describe('App saved locations flow', () => {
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
