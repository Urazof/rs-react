import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { geocodeCity, fetchWeather } from './weather';

function mockFetchJson(data: unknown) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(data),
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('geocodeCity success and empty cases', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('calls geocoding endpoint and returns parsed coordinates', async () => {
    const fetchMock = mockFetchJson({
      results: [{ name: 'Berlin', latitude: 52.52, longitude: 13.41 }],
    });

    const result = await geocodeCity('Berlin');

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('https://geocoding-api.open-meteo.com/v1/search?'),
      { signal: undefined },
    );
    expect(result).toEqual({
      ok: true,
      data: { name: 'Berlin', latitude: 52.52, longitude: 13.41 },
    });
  });

  it('returns not-found error when results key is missing in response', async () => {
    mockFetchJson({ generationtime_ms: 0.5 });

    const result = await geocodeCity('Atlantis');

    expect(result).toEqual({
      ok: false,
      error: 'City "Atlantis" not found',
    });
  });
});

describe('geocodeCity error and abort handling', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns human-readable error when response.ok is false', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }));

    const result = await geocodeCity('Paris');

    expect(result).toEqual({
      ok: false,
      error: 'Unable to search for city right now',
    });
  });

  it('returns connection error when fetch rejects', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    const result = await geocodeCity('London');

    expect(result).toEqual({
      ok: false,
      error: 'Unable to search for city. Check your connection',
    });
  });

  it('forwards AbortSignal to fetch and rethrows AbortError', async () => {
    const abortError = new DOMException('The operation was aborted', 'AbortError');
    const fetchMock = vi.fn().mockRejectedValue(abortError);
    vi.stubGlobal('fetch', fetchMock);

    const controller = new AbortController();
    controller.abort();

    await expect(geocodeCity('Madrid', controller.signal)).rejects.toThrow(
      'The operation was aborted',
    );
    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), { signal: controller.signal });
  });
});

describe('fetchWeather success', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-14T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('calls forecast endpoint with fahrenheit unit when imperial is requested', async () => {
    const fetchMock = mockFetchJson({
      current: { temperature_2m: 75.4, weather_code: 1 },
    });

    const result = await fetchWeather(40.71, -74.01, 'imperial');

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(
        /^https:\/\/api\.open-meteo\.com\/v1\/forecast\?.*temperature_unit=fahrenheit/u,
      ),
      { signal: undefined },
    );
    expect(result).toEqual({
      ok: true,
      data: { tempC: 75.4, code: 1, fetchedAt: Date.now() },
    });
  });
});

describe('fetchWeather error and abort handling', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns error when response.ok is false or current block is missing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    expect(await fetchWeather(52.52, 13.41, 'metric')).toEqual({
      ok: false,
      error: 'Unable to load weather forecast right now',
    });

    mockFetchJson({});
    expect(await fetchWeather(52.52, 13.41, 'metric')).toEqual({
      ok: false,
      error: 'Unable to load weather forecast right now',
    });
  });

  it('returns connection error on network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Offline')));

    expect(await fetchWeather(52.52, 13.41, 'metric')).toEqual({
      ok: false,
      error: 'Unable to load weather forecast. Check your connection',
    });
  });

  it('forwards AbortSignal to fetch and rethrows AbortError', async () => {
    const abortError = new DOMException('Aborted', 'AbortError');
    const fetchMock = vi.fn().mockRejectedValue(abortError);
    vi.stubGlobal('fetch', fetchMock);

    const controller = new AbortController();
    await expect(fetchWeather(52.52, 13.41, 'metric', controller.signal)).rejects.toThrow(
      'Aborted',
    );
    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), { signal: controller.signal });
  });
});
