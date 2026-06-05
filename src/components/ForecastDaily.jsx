import * as Icons from 'lucide-react';
import { getWeatherDetails, celsiusToFahrenheit, getDayName } from '../utils/weatherHelpers';

export default function ForecastDaily({ weatherData, unit }) {
  if (!weatherData || !weatherData.daily) return null;

  const { time, weather_code, temperature_2m_max, temperature_2m_min } = weatherData.daily;

  // Render 7 days
  const dailyForecasts = time.map((dayTime, index) => {
    const code = weather_code[index];
    const maxTempC = temperature_2m_max[index];
    const minTempC = temperature_2m_min[index];
    
    // Convert temps based on selected unit
    const maxVal = unit === 'F' ? celsiusToFahrenheit(maxTempC) : Math.round(maxTempC);
    const minVal = unit === 'F' ? celsiusToFahrenheit(minTempC) : Math.round(minTempC);

    const { label, icon } = getWeatherDetails(code, 1); // assume day icon for general daily representation
    
    // Format day name (e.g. "Today" for index 0, or "Mon", "Tue" etc.)
    let dayLabel = getDayName(dayTime);
    if (index === 0) {
      dayLabel = 'Today';
    }

    return {
      id: dayTime,
      dayLabel,
      icon,
      label,
      maxVal,
      minVal
    };
  });

  return (
    <div className="glass-panel daily-container">
      <div className="section-title">
        <Icons.Calendar size={18} />
        <span>7-Day Forecast</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {dailyForecasts.map((forecast) => {
          const IconComp = Icons[forecast.icon] || Icons.Cloud;
          return (
            <div key={forecast.id} className="daily-row-item">
              <span className="daily-day-label">{forecast.dayLabel}</span>
              <div className="daily-icon-container">
                <div className="daily-icon" style={{ color: forecast.icon === 'Sun' ? '#f59e0b' : 'inherit' }}>
                  <IconComp size={20} />
                </div>
              </div>
              <span className="daily-desc-label" title={forecast.label}>
                {forecast.label}
              </span>
              <div className="daily-temp-range">
                <span className="daily-temp-high">{forecast.maxVal}°</span>
                <span className="daily-temp-low">{forecast.minVal}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
