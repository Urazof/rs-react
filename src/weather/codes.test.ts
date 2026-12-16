import { describe, it, expect } from 'vitest';
import { getWeatherInfo } from './codes';

describe('getWeatherInfo', () => {
  it.each([
    [0, 'Clear sky', '☀️'],
    [3, 'Overcast', '☁️'],
    [45, 'Fog', '🌫️'],
    [61, 'Slight rain', '🌧️'],
    [75, 'Heavy snow fall', '❄️'],
    [95, 'Thunderstorm', '⛈️'],
  ])('returns label and icon for known WMO code %i', (code, expectedLabel, expectedIcon) => {
    expect(getWeatherInfo(code)).toEqual({
      label: expectedLabel,
      icon: expectedIcon,
    });
  });

  it('returns fallback info for an unknown WMO code', () => {
    expect(getWeatherInfo(999)).toEqual({
      label: 'Unknown weather',
      icon: '🌡️',
    });
  });
});
