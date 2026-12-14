import type { Units } from '../types';
import { getWeatherInfo } from '../weather/codes';

export interface WeatherDisplayProps {
  tempC: number;
  units: Units;
  code: number;
}

export function WeatherDisplay({ tempC, units, code }: WeatherDisplayProps) {
  const { label, icon } = getWeatherInfo(code);
  const unitSymbol = units === 'metric' ? '°C' : '°F';

  return (
    <div>
      <p>
        {Math.round(tempC)}
        {unitSymbol}
      </p>
      <p title={`WMO code: ${String(code)}`}>
        <span aria-hidden="true">{icon}</span> {label}
      </p>
    </div>
  );
}
