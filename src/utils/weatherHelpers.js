/**
 * WMO Weather Interpretation Codes (WW)
 * Maps Open-Meteo weather codes to clean descriptions, gradient themes, and Lucide icon keys.
 */
export const weatherCodeMap = {
  0: { label: 'Clear Sky', icon: 'Sun', theme: 'sunny' },
  1: { label: 'Mainly Clear', icon: 'CloudSun', theme: 'sunny' },
  2: { label: 'Partly Cloudy', icon: 'CloudSun', theme: 'cloudy' },
  3: { label: 'Overcast', icon: 'Cloud', theme: 'cloudy' },
  45: { label: 'Foggy', icon: 'CloudFog', theme: 'cloudy' },
  48: { label: 'Depositing Rime Fog', icon: 'CloudFog', theme: 'cloudy' },
  51: { label: 'Light Drizzle', icon: 'CloudDrizzle', theme: 'rainy' },
  53: { label: 'Moderate Drizzle', icon: 'CloudDrizzle', theme: 'rainy' },
  55: { label: 'Dense Drizzle', icon: 'CloudDrizzle', theme: 'rainy' },
  56: { label: 'Light Freezing Drizzle', icon: 'CloudSnow', theme: 'snowy' },
  57: { label: 'Dense Freezing Drizzle', icon: 'CloudSnow', theme: 'snowy' },
  61: { label: 'Slight Rain', icon: 'CloudRain', theme: 'rainy' },
  63: { label: 'Moderate Rain', icon: 'CloudRain', theme: 'rainy' },
  65: { label: 'Heavy Rain', icon: 'CloudRain', theme: 'rainy' },
  66: { label: 'Light Freezing Rain', icon: 'CloudSnow', theme: 'snowy' },
  67: { label: 'Heavy Freezing Rain', icon: 'CloudSnow', theme: 'snowy' },
  71: { label: 'Slight Snowfall', icon: 'Snowflake', theme: 'snowy' },
  73: { label: 'Moderate Snowfall', icon: 'Snowflake', theme: 'snowy' },
  75: { label: 'Heavy Snowfall', icon: 'Snowflake', theme: 'snowy' },
  77: { label: 'Snow Grains', icon: 'Snowflake', theme: 'snowy' },
  80: { label: 'Slight Rain Showers', icon: 'CloudRain', theme: 'rainy' },
  81: { label: 'Moderate Rain Showers', icon: 'CloudRain', theme: 'rainy' },
  82: { label: 'Violent Rain Showers', icon: 'CloudRain', theme: 'rainy' },
  85: { label: 'Slight Snow Showers', icon: 'Snowflake', theme: 'snowy' },
  86: { label: 'Heavy Snow Showers', icon: 'Snowflake', theme: 'snowy' },
  95: { label: 'Thunderstorm', icon: 'CloudLightning', theme: 'thunder' },
  96: { label: 'Thunderstorm with Hail', icon: 'CloudLightning', theme: 'thunder' },
  99: { label: 'Severe Thunderstorm with Hail', icon: 'CloudLightning', theme: 'thunder' },
};

/**
 * Gets weather text, Lucide icon name, and background theme class for a WMO code.
 * Falls back to "Cloud" if code is not mapped.
 */
export function getWeatherDetails(code, isDay = 1) {
  const data = weatherCodeMap[code];
  if (!data) {
    return { label: 'Unknown', icon: 'Cloud', theme: 'cloudy' };
  }

  // Adjust theme for night if it's clear
  let theme = data.theme;
  if (!isDay && (theme === 'sunny' || theme === 'cloudy')) {
    theme = 'night';
  }

  // Choose appropriate night icon keys if clear
  let icon = data.icon;
  if (!isDay) {
    if (icon === 'Sun') icon = 'Moon';
    if (icon === 'CloudSun') icon = 'CloudMoon';
  }

  return { label: data.label, icon, theme };
}

/**
 * Search cities using the Open-Meteo Geocoding API.
 * Uses native fetch (Promises & async/await).
 */
export async function searchCity(cityName) {
  if (!cityName || cityName.trim().length < 2) return [];
  
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=5&language=en&format=json`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Geocoding service unavailable');
    }
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('Error in searchCity:', error);
    throw error;
  }
}

/**
 * Fetches comprehensive weather forecast data for coordinates.
 * Returns parsed current, hourly, and daily datasets.
 */
export async function fetchWeatherData(latitude, longitude, timezone = 'auto') {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl&hourly=temperature_2m,weather_code,relative_humidity_2m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=${encodeURIComponent(timezone)}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Weather forecast service unavailable');
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error in fetchWeatherData:', error);
    throw error;
  }
}

/**
 * Converts Celsius to Fahrenheit.
 */
export function celsiusToFahrenheit(c) {
  return Math.round((c * 9) / 5 + 32);
}

/**
 * Formats a ISO 8601 string or Unix timestamp into a readable weekday/time.
 */
export function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
}

export function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
}

export function getDayName(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString([], { weekday: 'short' });
}
