import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { App } from './App';

describe('App saved locations flow', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows empty state initially, saves searched city, and removes it', async () => {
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
    const savedSection = screen.getByRole('region', { name: /saved locations/iu });
    expect(within(savedSection).getByText(/no saved locations yet/iu)).toBeInTheDocument();

    await user.type(screen.getByRole('textbox', { name: /city/iu }), 'Tokyo');
    await user.click(screen.getByRole('button', { name: /search/iu }));

    const saveButton = await screen.findByRole('button', { name: 'Save' });
    await user.click(saveButton);

    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();
    expect(within(savedSection).getByRole('heading', { name: 'Tokyo' })).toBeInTheDocument();
    expect(within(savedSection).getByText('22°C')).toBeInTheDocument();

    await user.click(within(savedSection).getByRole('button', { name: 'Remove Tokyo' }));
    expect(within(savedSection).getByText(/no saved locations yet/iu)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
  });
});
