import { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import WeatherDetails from './components/WeatherDetails';
import ForecastHourly from './components/ForecastHourly';
import ForecastDaily from './components/ForecastDaily';
import { fetchWeatherData, searchCity, getWeatherDetails } from './utils/weatherHelpers';
import * as Icons from 'lucide-react';

const DEFAULT_FAVORITES = [
  { name: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York' },
  { name: 'London', country: 'United Kingdom', latitude: 51.5085, longitude: -0.1257, timezone: 'Europe/London' },
  { name: 'Tokyo', country: 'Japan', latitude: 35.6895, longitude: 139.6917, timezone: 'Asia/Tokyo' }
];

export default function App() {
  // Load favorite cities list from localStorage or use defaults
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('skyGlow_favorites');
    return saved ? JSON.parse(saved) : DEFAULT_FAVORITES;
  });

  // Active City details (starts with the first favorite, usually New York)
  const [activeCity, setActiveCity] = useState(() => {
    return favorites.length > 0 ? favorites[0] : DEFAULT_FAVORITES[0];
  });

  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load selected unit (C vs F) from localStorage or default to C
  const [unit, setUnit] = useState(() => {
    return localStorage.getItem('skyGlow_unit') || 'C';
  });

  // Persist temperature unit changes
  const toggleUnit = () => {
    const nextUnit = unit === 'C' ? 'F' : 'C';
    setUnit(nextUnit);
    localStorage.setItem('skyGlow_unit', nextUnit);
  };

  // Main Effect: Fetch weather data whenever activeCity changes
  useEffect(() => {
    if (!activeCity) return;

    let isCancelled = false;

    const loadWeather = async () => {
      setLoading(true);
      setError(null);
      try {
        let lat = activeCity.latitude;
        let lon = activeCity.longitude;
        let timezone = activeCity.timezone || 'auto';
        let name = activeCity.name;

        // If coordinates are missing (e.g. searched city directly by typing name and pressing Enter)
        if (lat === null || lon === null) {
          const results = await searchCity(name);
          if (results && results.length > 0) {
            const match = results[0];
            lat = match.latitude;
            lon = match.longitude;
            timezone = match.timezone || 'auto';
            
            if (!isCancelled) {
              setActiveCity({
                name: match.name,
                admin1: match.admin1,
                country: match.country,
                latitude: lat,
                longitude: lon,
                timezone
              });
            }
          } else {
            throw new Error(`City "${name}" could not be found.`);
          }
        }

        if (lat !== null && lon !== null) {
          const data = await fetchWeatherData(lat, lon, timezone);
          if (!isCancelled) {
            setWeatherData(data);
          }
        }
      } catch (err) {
        console.error('Error fetching weather:', err);
        if (!isCancelled) {
          setError(err.message || 'Unable to retrieve weather forecast. Please check your network connection.');
          setWeatherData(null);
        }
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    loadWeather();

    return () => {
      isCancelled = true;
    };
  }, [activeCity]);

  // Handle setting user's current geolocation
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setGeoLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        // Label it clearly, open-meteo will run using exact lat/lon
        const cityInfo = {
          name: 'My Location',
          latitude,
          longitude,
          timezone: 'auto'
        };
        setActiveCity(cityInfo);
        setGeoLoading(false);
      },
      (geoError) => {
        console.error('Geolocation error:', geoError);
        let msg = 'Could not access your location. Please check location permissions.';
        if (geoError.code === geoError.PERMISSION_DENIED) {
          msg = 'Location access denied. Please search manually or enable location access in settings.';
        }
        setError(msg);
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Toggle favorite status for the current activeCity
  const handleToggleFavorite = () => {
    if (!activeCity || activeCity.name === 'My Location') return;

    const isFav = favorites.some(
      (f) => f.name.toLowerCase() === activeCity.name.toLowerCase() &&
             Math.abs(f.latitude - activeCity.latitude) < 0.01 &&
             Math.abs(f.longitude - activeCity.longitude) < 0.01
    );

    let updated;
    if (isFav) {
      updated = favorites.filter(
        (f) => !(f.name.toLowerCase() === activeCity.name.toLowerCase() &&
                 Math.abs(f.latitude - activeCity.latitude) < 0.01 &&
                 Math.abs(f.longitude - activeCity.longitude) < 0.01)
      );
    } else {
      updated = [...favorites, activeCity];
    }
    setFavorites(updated);
    localStorage.setItem('skyGlow_favorites', JSON.stringify(updated));
  };

  // Delete favorite city directly from pill
  const handleDeleteFavorite = (e, favToDelete) => {
    e.stopPropagation();
    const updated = favorites.filter(
      (f) => !(f.name.toLowerCase() === favToDelete.name.toLowerCase() &&
               Math.abs(f.latitude - favToDelete.latitude) < 0.01 &&
               Math.abs(f.longitude - favToDelete.longitude) < 0.01)
    );
    setFavorites(updated);
    localStorage.setItem('skyGlow_favorites', JSON.stringify(updated));
  };

  // Check if current activeCity is a favorite
  const isCurrentCityFavorite = activeCity && activeCity.name !== 'My Location' && favorites.some(
    (f) => f.name.toLowerCase() === activeCity.name.toLowerCase() &&
           Math.abs(f.latitude - activeCity.latitude) < 0.01 &&
           Math.abs(f.longitude - activeCity.longitude) < 0.01
  );

  // Dynamic Theme Class based on weather condition
  const weatherCode = weatherData?.current?.weather_code ?? 0;
  const isDay = weatherData?.current?.is_day ?? 1;
  const { theme } = getWeatherDetails(weatherCode, isDay);

  // Format full header location label
  const locationLabel = activeCity
    ? `${activeCity.name}${activeCity.admin1 ? `, ${activeCity.admin1}` : ''}${activeCity.country ? `, ${activeCity.country}` : ''}`
    : 'Weather App';

  return (
    <div className={`weather-app-container theme-${theme || 'night'}`}>
      <div className="app-content">
        
        {/* App Header */}
        <header className="app-header">
          <div className="app-title-container">
            <h1 className="app-title">
              SkyGlow <span className="title-tag">Live</span>
            </h1>
          </div>
          
          <SearchBar 
            onSelectCity={setActiveCity} 
            onUseCurrentLocation={handleUseCurrentLocation}
            isGeoLoading={geoLoading}
          />

          <div className="header-actions">
            <button 
              type="button" 
              className="toggle-btn"
              onClick={toggleUnit}
              title={`Switch to °${unit === 'C' ? 'F' : 'C'}`}
            >
              <Icons.Thermometer size={16} />
              <span>°{unit}</span>
            </button>
          </div>
        </header>

        {/* Saved Favorites Pills Bar */}
        {favorites.length > 0 && (
          <div className="favorites-container glass-panel" style={{ padding: '0.75rem 1.25rem' }}>
            <span className="favorites-title">Favorites</span>
            <div className="favorites-list">
              {favorites.map((fav, index) => {
                const isActive = activeCity && 
                  activeCity.name.toLowerCase() === fav.name.toLowerCase() && 
                  Math.abs(activeCity.latitude - fav.latitude) < 0.01;
                return (
                  <button
                    key={`${fav.name}-${fav.latitude}-${index}`}
                    className={`favorite-pill ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveCity(fav)}
                    type="button"
                  >
                    <span>{fav.name}</span>
                    <span 
                      className="delete-fav-btn" 
                      onClick={(e) => handleDeleteFavorite(e, fav)}
                      title="Remove from favorites"
                    >
                      <Icons.X size={12} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Main Dashboard Layout */}
        {error ? (
          <div className="glass-panel error-card">
            <Icons.AlertTriangle size={48} color="#f87171" style={{ animation: 'float 3s ease-in-out infinite' }} />
            <h2 className="error-title">Weather Service Error</h2>
            <p className="error-text">{error}</p>
            <button 
              type="button" 
              className="error-btn"
              onClick={() => {
                // Force state update to re-fetch
                const current = activeCity;
                setActiveCity(null);
                setTimeout(() => setActiveCity(current), 50);
              }}
            >
              Try Again
            </button>
          </div>
        ) : loading ? (
          /* High-Fidelity Skeleton Loading State */
          <div className="dashboard-grid">
            <div className="column-left">
              {/* Main Weather Card Skeleton */}
              <div className="glass-panel main-weather-card">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '60%' }}>
                      <div className="skeleton-pulse skeleton-text" style={{ width: '80%', height: '1.8rem' }}></div>
                      <div className="skeleton-pulse skeleton-text" style={{ width: '40%', height: '0.85rem' }}></div>
                    </div>
                    <div className="skeleton-pulse skeleton-circle" style={{ width: '36px', height: '36px' }}></div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <div className="skeleton-pulse skeleton-text" style={{ width: '100px', height: '4.5rem' }}></div>
                      <div className="skeleton-pulse skeleton-text" style={{ width: '120px', height: '1rem' }}></div>
                    </div>
                    <div className="skeleton-pulse skeleton-circle" style={{ width: '84px', height: '84px' }}></div>
                  </div>
                </div>
              </div>

              {/* Weather Details Grid Skeleton */}
              <div className="details-grid">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="glass-panel detail-card" style={{ gap: '0.75rem' }}>
                    <div className="skeleton-pulse skeleton-text" style={{ width: '40%', height: '0.75rem' }}></div>
                    <div className="skeleton-pulse skeleton-text" style={{ width: '60%', height: '1.5rem' }}></div>
                    <div className="skeleton-pulse skeleton-text" style={{ width: '50%', height: '0.75rem' }}></div>
                  </div>
                ))}
              </div>
            </div>

            <div className="column-right">
              {/* Hourly Forecast Skeleton */}
              <div className="glass-panel hourly-container">
                <div className="skeleton-pulse skeleton-text" style={{ width: '150px', height: '1rem' }} ></div>
                <div className="hourly-scroll-track" style={{ gap: '0.75rem', overflow: 'hidden' }}>
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="hourly-item-card" style={{ flex: '0 0 76px', gap: '0.75rem' }}>
                      <div className="skeleton-pulse skeleton-text" style={{ width: '70%', height: '0.75rem' }}></div>
                      <div className="skeleton-pulse skeleton-circle" style={{ width: '28px', height: '28px' }}></div>
                      <div className="skeleton-pulse skeleton-text" style={{ width: '60%', height: '0.85rem' }}></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Daily Forecast Skeleton */}
              <div className="glass-panel daily-container">
                <div className="skeleton-pulse skeleton-text" style={{ width: '150px', height: '1rem' }}></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="daily-row-item" style={{ gridTemplateColumns: '80px 40px 1fr 100px' }}>
                      <div className="skeleton-pulse skeleton-text" style={{ width: '70%', height: '0.9rem' }}></div>
                      <div className="skeleton-pulse skeleton-circle" style={{ width: '20px', height: '20px', margin: '0 auto' }}></div>
                      <div className="skeleton-pulse skeleton-text" style={{ width: '50%', height: '0.8rem' }}></div>
                      <div className="skeleton-pulse skeleton-text" style={{ width: '60%', height: '0.9rem', marginLeft: 'auto' }}></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Main Dashboard Content Grid */
          weatherData && (
            <div className="dashboard-grid">
              
              <div className="column-left">
                {/* Main Temperature and Current weather Card */}
                <WeatherCard 
                  weatherData={weatherData} 
                  locationName={locationLabel} 
                  unit={unit}
                  isFavorite={isCurrentCityFavorite}
                  onToggleFavorite={handleToggleFavorite}
                />

                {/* Grid of Weather detailed parameters */}
                <WeatherDetails 
                  weatherData={weatherData} 
                  unit={unit} 
                />
              </div>

              <div className="column-right">
                {/* Hourly scrollable row */}
                <ForecastHourly 
                  weatherData={weatherData} 
                  unit={unit} 
                />

                {/* 7-day forecast listing */}
                <ForecastDaily 
                  weatherData={weatherData} 
                  unit={unit} 
                />
              </div>

            </div>
          )
        )}

      </div>
    </div>
  );
}
