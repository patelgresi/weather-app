import * as Icons from 'lucide-react';
import { getWeatherDetails, celsiusToFahrenheit } from '../utils/weatherHelpers';

export default function ForecastHourly({ weatherData, unit }) {
  if (!weatherData || !weatherData.hourly) return null;

  const { time, temperature_2m, weather_code, is_day } = weatherData.hourly;

  // Find the index representing the current hour
  const now = new Date();
  let currentIndex = time.findIndex(t => new Date(t) >= now);
  if (currentIndex === -1) currentIndex = 0;

  // Slice next 12 hours (displaying every hour is beautiful, or let's display 12 hours to keep it neat)
  // Let's show 12 hours at 1-hour intervals for max responsiveness
  const hourlyData = [];
  for (let i = 0; i < 15; i++) {
    const idx = currentIndex + i;
    if (idx < time.length) {
      const tempC = temperature_2m[idx];
      const tempVal = unit === 'F' ? celsiusToFahrenheit(tempC) : Math.round(tempC);
      const code = weather_code[idx];
      const isDayHour = is_day ? is_day[idx] : 1;
      const { label, icon } = getWeatherDetails(code, isDayHour);

      // Format time label (e.g. "4 PM", or "Now" for the first index)
      const hourDate = new Date(time[idx]);
      let timeLabel = hourDate.toLocaleTimeString([], { hour: 'numeric', hour12: true });
      if (i === 0) timeLabel = 'Now';

      hourlyData.push({
        timeLabel,
        tempVal,
        label,
        icon,
        isCurrent: i === 0,
        id: time[idx]
      });
    }
  }

  return (
    <div className="glass-panel hourly-container">
      <div className="section-title">
        <Icons.Clock size={18} />
        <span>Hourly Forecast</span>
      </div>

      <div className="hourly-scroll-track">
        {hourlyData.map((hour) => {
          const IconComp = Icons[hour.icon] || Icons.Cloud;
          return (
            <div 
              key={hour.id} 
              className={`hourly-item-card ${hour.isCurrent ? 'current' : ''}`}
            >
              <span className="hourly-time">{hour.timeLabel}</span>
              <div className="hourly-icon" style={{ color: hour.icon === 'Sun' ? '#f59e0b' : 'inherit' }}>
                <IconComp size={22} strokeWidth={2} />
              </div>
              <span className="hourly-temp">{hour.tempVal}°</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
