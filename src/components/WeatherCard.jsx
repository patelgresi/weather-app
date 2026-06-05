import * as Icons from 'lucide-react';
import { getWeatherDetails, celsiusToFahrenheit, formatDate } from '../utils/weatherHelpers';

export default function WeatherCard({ weatherData, locationName, unit, isFavorite, onToggleFavorite }) {
  if (!weatherData) return null;

  const current = weatherData.current;
  const tempC = current.temperature_2m;
  const feelsC = current.apparent_temperature;
  const weatherCode = current.weather_code;
  const isDay = current.is_day;

  // Convert temp based on selected unit
  const tempVal = unit === 'F' ? celsiusToFahrenheit(tempC) : Math.round(tempC);
  const feelsVal = unit === 'F' ? celsiusToFahrenheit(feelsC) : Math.round(feelsC);

  // Get description and Lucide icon name mapped from the WMO code
  const { label, icon, theme } = getWeatherDetails(weatherCode, isDay);
  
  // Resolve Lucide React component dynamically
  const IconComponent = Icons[icon] || Icons.Cloud;

  return (
    <div className="glass-panel main-weather-card">
      <div className="weather-card-header">
        <div className="location-info">
          <h2 className="location-name">{locationName}</h2>
          <span className="weather-date">{formatDate(current.time)}</span>
        </div>
        <button
          onClick={onToggleFavorite}
          className={`pin-fav-btn ${isFavorite ? 'pinned' : ''}`}
          title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Icons.Star size={20} fill={isFavorite ? '#fbbf24' : 'none'} style={{ stroke: isFavorite ? '#fbbf24' : 'currentColor' }} />
        </button>
      </div>

      <div className="weather-main-content">
        <div className="temperature-display">
          <div className="temp-num-container">
            <span className="temp-value">{tempVal}</span>
            <span className="temp-unit">°{unit}</span>
          </div>
          <span className="feels-like">
            Feels like: <strong>{feelsVal}°{unit}</strong>
          </span>
        </div>

        <div className="weather-visuals">
          <div className="weather-icon-large" style={{ color: theme === 'sunny' ? '#f59e0b' : 'inherit' }}>
            <IconComponent size={84} strokeWidth={1.5} />
          </div>
          <span className="weather-desc-label">{label}</span>
        </div>
      </div>

      {/* Small informative status overlay */}
      <div style={{ display: 'flex', gap: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '0.75rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>
        <span>Day/Night: {isDay ? 'Daytime' : 'Nighttime'}</span>
        <span>•</span>
        <span>Precipitation: {current.precipitation} mm</span>
      </div>
    </div>
  );
}
