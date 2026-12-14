import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { useWeatherSearch } from './useWeatherSearch';

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

function mockGeoResponse(name: string, latitude: number, longitude: number) {
  return {
    ok: true,
    json: () => Promise.resolve({ results: [{ name, latitude, longitude }] }),
  };
}

function mockWeatherResponse(temp: number, code: number) {
  return {
    ok: true,
    json: () => Promise.resolve({ current: { temperature_2m: temp, weather_code: code } }),
  };
}

describe('useWeatherSearch success flow', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('transitions from idle to loading to success', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(mockGeoResponse('Paris', 48.85, 2.35))
      .mockResolvedValueOnce(mockWeatherResponse(18.4, 1));
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useWeatherSearch());
    expect(result.current.state).toEqual({ status: 'idle' });

    act(() => {
      result.current.search('Paris', 'metric');
    });
    expect(result.current.state).toEqual({ status: 'loading' });

    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });

    if (result.current.state.status === 'success') {
      expect(result.current.state.data.name).toBe('Paris');
      expect(result.current.state.data.weather.tempC).toBe(18.4);
    }
  });
});

describe('useWeatherSearch error flows', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sets error state when geocoding fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve({}) }),
    );

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('UnknownTown', 'metric');
    });

    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: 'error',
        error: 'City "UnknownTown" not found',
      });
    });
  });

  it('sets error state when forecast request fails after geocoding', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(mockGeoResponse('Rome', 41.9, 12.49))
      .mockResolvedValueOnce({ ok: false, status: 500 });
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('Rome', 'metric');
    });

    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: 'error',
        error: 'Unable to load weather forecast right now',
      });
    });
  });
});

describe('useWeatherSearch race condition', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('ignores stale response when earlier request resolves after newer one', async () => {
    const berlinGeo = createDeferred<unknown>();
    const fetchMock = vi
      .fn()
      .mockReturnValueOnce(berlinGeo.promise)
      .mockResolvedValueOnce(mockGeoResponse('London', 51.5, -0.12))
      .mockResolvedValueOnce(mockWeatherResponse(15, 3))
      .mockResolvedValueOnce(mockWeatherResponse(28, 0));
    vi.stubGlobal('fetch', fetchMock);

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('Berlin', 'metric');
    });
    act(() => {
      result.current.search('London', 'metric');
    });

    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });

    await act(async () => {
      berlinGeo.resolve(mockGeoResponse('Berlin', 52.52, 13.41));
      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });
    });

    expect(result.current.state.status).toBe('success');
    if (result.current.state.status === 'success') {
      expect(result.current.state.data.name).toBe('London');
    }
  });
});

describe('useWeatherSearch unmount cancellation', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('aborts in-flight signal and skips subsequent forecast fetch after unmount', async () => {
    const deferredGeo = createDeferred<unknown>();
    const signals: AbortSignal[] = [];
    const fetchMock = vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
      if (init?.signal) {
        signals.push(init.signal);
      }
      return deferredGeo.promise;
    });
    vi.stubGlobal('fetch', fetchMock);

    const { result, unmount } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('Madrid', 'metric');
    });
    unmount();
    expect(signals[0]?.aborted).toBe(true);

    await act(async () => {
      deferredGeo.resolve(mockGeoResponse('Madrid', 40.42, -3.7));
      await new Promise((resolve) => {
        setTimeout(resolve, 0);
      });
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
