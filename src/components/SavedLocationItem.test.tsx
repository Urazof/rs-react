import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, afterEach } from 'vitest';
import type { SavedLocation } from '../types';
import { SavedLocationItem } from './SavedLocationItem';

const baseLocation: SavedLocation = {
  id: 'loc-1',
  name: 'Paris',
  latitude: 48.85,
  longitude: 2.35,
  units: 'imperial',
  weather: { tempC: 68.4, code: 1, fetchedAt: 1700000000000 },
  status: 'success',
};

describe('SavedLocationItem user interactions', () => {
  it('calls onRefresh(id) and onRemove(id) on button clicks', async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();
    const onRemove = vi.fn();

    render(
      <SavedLocationItem
        location={baseLocation}
        onRefresh={onRefresh}
        onRefreshSuccess={vi.fn()}
        onRefreshError={vi.fn()}
        onRemove={onRemove}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Refresh Paris' }));
    expect(onRefresh).toHaveBeenCalledWith('loc-1');

    await user.click(screen.getByRole('button', { name: 'Remove Paris' }));
    expect(onRemove).toHaveBeenCalledWith('loc-1');
  });

  it('renders fallback text when weather is missing', () => {
    render(
      <SavedLocationItem
        location={{ ...baseLocation, weather: undefined, status: 'idle' }}
        onRefresh={vi.fn()}
        onRefreshSuccess={vi.fn()}
        onRefreshError={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getByText('No weather data')).toBeInTheDocument();
  });
});

describe('SavedLocationItem refresh success', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('disables Refresh button, fetches once with coordinates and units, and calls onRefreshSuccess', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ current: { temperature_2m: 77, weather_code: 0 } }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const onRefreshSuccess = vi.fn();

    render(
      <SavedLocationItem
        location={{ ...baseLocation, status: 'loading' }}
        onRefresh={vi.fn()}
        onRefreshSuccess={onRefreshSuccess}
        onRefreshError={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Refresh Paris' })).toBeDisabled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const calledUrl = String(fetchMock.mock.calls[0]?.[0]);
    expect(calledUrl).toContain('latitude=48.85&longitude=2.35');
    expect(calledUrl).toContain('temperature_unit=fahrenheit');

    await waitFor(() => {
      expect(onRefreshSuccess).toHaveBeenCalledWith(
        'loc-1',
        expect.objectContaining({ tempC: 77, code: 0 }),
      );
    });
  });
});

describe('SavedLocationItem refresh error', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('calls onRefreshError when fetch fails during loading', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    const onRefreshError = vi.fn();

    render(
      <SavedLocationItem
        location={{ ...baseLocation, status: 'loading' }}
        onRefresh={vi.fn()}
        onRefreshSuccess={vi.fn()}
        onRefreshError={onRefreshError}
        onRemove={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(onRefreshError).toHaveBeenCalledWith(
        'loc-1',
        'Unable to load weather forecast right now',
      );
    });
  });
});

describe('SavedLocationItem refresh abort on unmount', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('aborts signal on unmount and does not call callbacks on late resolution', async () => {
    let resolveFetch!: (value: unknown) => void;
    const signals: AbortSignal[] = [];
    const onRefreshSuccess = vi.fn();

    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
        if (init?.signal) {
          signals.push(init.signal);
        }
        return new Promise((resolve) => {
          resolveFetch = resolve;
        });
      }),
    );

    const { unmount } = render(
      <SavedLocationItem
        location={{ ...baseLocation, status: 'loading' }}
        onRefresh={vi.fn()}
        onRefreshSuccess={onRefreshSuccess}
        onRefreshError={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    unmount();
    expect(signals[0]?.aborted).toBe(true);

    await act(async () => {
      resolveFetch({
        ok: true,
        json: () => Promise.resolve({ current: { temperature_2m: 80, weather_code: 0 } }),
      });
      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });
    });

    expect(onRefreshSuccess).not.toHaveBeenCalled();
  });
});
