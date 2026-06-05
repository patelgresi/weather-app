import { Wind, Droplets, Compass, Sun } from 'lucide-react';

export default function WeatherDetails({ weatherData, unit }) {
  if (!weatherData) return null;

  const current = weatherData.current;
  const daily = weatherData.daily;

  // Wind Data
  const windSpeedKmh = current.wind_speed_10m;
  const windDirDeg = current.wind_direction_10m;
  const windSpeed = unit === 'F' 
    ? `${Math.round(windSpeedKmh * 0.621371)} mph` 
    : `${Math.round(windSpeedKmh)} km/h`;

  // Calculate cardinal wind direction
  const windDirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const windDirection = windDirs[Math.round(windDirDeg / 45) % 8];

  // Humidity Data
  const humidity = current.relative_humidity_2m;
  let humidityBadge = 'Comfortable';
  let humidityColor = 'rgba(56, 189, 248, 0.2)';
  let humidityTextColor = '#38bdf8';
  if (humidity < 30) {
    humidityBadge = 'Dry';
    humidityColor = 'rgba(245, 158, 11, 0.2)';
    humidityTextColor = '#fbbf24';
  } else if (humidity > 60) {
    humidityBadge = 'Humid';
    humidityColor = 'rgba(59, 130, 246, 0.2)';
    humidityTextColor = '#60a5fa';
  }

  // Air Pressure
  const pressure = current.pressure_msl;
  let pressureBadge = 'Normal';
  if (pressure < 1009) pressureBadge = 'Low';
  if (pressure > 1021) pressureBadge = 'High';

  // UV Index
  // Take today's max UV index (index 0 in daily.uv_index_max array)
  const uvIndex = daily && daily.uv_index_max ? daily.uv_index_max[0] : 0;
  let uvBadge = 'Low';
  let uvTextColor = '#4ade80';
  let uvBgColor = 'rgba(74, 222, 128, 0.15)';
  
  if (uvIndex >= 3 && uvIndex <= 5) {
    uvBadge = 'Moderate';
    uvTextColor = '#facc15';
    uvBgColor = 'rgba(250, 204, 21, 0.15)';
  } else if (uvIndex >= 6 && uvIndex <= 7) {
    uvBadge = 'High';
    uvTextColor = '#f97316';
    uvBgColor = 'rgba(249, 115, 22, 0.15)';
  } else if (uvIndex >= 8) {
    uvBadge = 'Very High';
    uvTextColor = '#ef4444';
    uvBgColor = 'rgba(239, 68, 68, 0.15)';
  }

  return (
    <div className="details-grid">
      {/* Wind Card */}
      <div className="glass-panel detail-card">
        <div className="detail-header">
          <Wind size={14} />
          <span>Wind</span>
        </div>
        <span className="detail-value">{windSpeed}</span>
        <div className="detail-indicator">
          <Compass size={12} />
          <span>Direction: <strong>{windDirection} ({windDirDeg}°)</strong></span>
        </div>
      </div>

      {/* Humidity Card */}
      <div className="glass-panel detail-card">
        <div className="detail-header">
          <Droplets size={14} />
          <span>Humidity</span>
        </div>
        <span className="detail-value">{humidity}%</span>
        <div className="detail-indicator">
          <span 
            className="detail-badge" 
            style={{ backgroundColor: humidityColor, color: humidityTextColor }}
          >
            {humidityBadge}
          </span>
        </div>
      </div>

      {/* Air Pressure Card */}
      <div className="glass-panel detail-card">
        <div className="detail-header">
          <Compass size={14} />
          <span>Pressure</span>
        </div>
        <span className="detail-value">{Math.round(pressure)} hPa</span>
        <div className="detail-indicator">
          <span className="detail-badge" style={{ backgroundColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.8)' }}>
            {pressureBadge}
          </span>
        </div>
      </div>

      {/* UV Index Card */}
      <div className="glass-panel detail-card">
        <div className="detail-header">
          <Sun size={14} />
          <span>UV Index</span>
        </div>
        <span className="detail-value">{uvIndex.toFixed(1)}</span>
        <div className="detail-indicator">
          <span className="detail-badge" style={{ backgroundColor: uvBgColor, color: uvTextColor }}>
            {uvBadge}
          </span>
        </div>
      </div>
    </div>
  );
}
