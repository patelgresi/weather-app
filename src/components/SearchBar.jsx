import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X } from 'lucide-react';
import { searchCity } from '../utils/weatherHelpers';

export default function SearchBar({ onSelectCity, onUseCurrentLocation, isGeoLoading }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced Search logic for geocoding API suggestions
  useEffect(() => {
    if (query.trim().length < 2) {
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await searchCity(query);
        setSuggestions(results);
        setShowDropdown(true);
      } catch (err) {
        console.error('Failed to fetch suggestions:', err);
      } finally {
        setLoading(false);
      }
    }, 450); // 450ms debounce delay

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (suggestions.length > 0) {
      handleSelect(suggestions[0]);
    } else if (query.trim().length >= 2) {
      // If no suggestion but user presses enter, try to run a search for this exact string
      onSelectCity({
        name: query.trim(),
        latitude: null,
        longitude: null
      });
      setShowDropdown(false);
    }
  };

  const handleSelect = (city) => {
    onSelectCity({
      name: city.name,
      admin1: city.admin1,
      country: city.country,
      latitude: city.latitude,
      longitude: city.longitude,
      timezone: city.timezone
    });
    setQuery('');
    setSuggestions([]);
    setShowDropdown(false);
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setShowDropdown(false);
  };

  return (
    <div className="search-container" ref={dropdownRef}>
      <form onSubmit={handleSubmit} className="search-bar-form">
        <Search size={18} className="search-icon" style={{ opacity: 0.6, marginRight: '8px' }} />
        <input
          type="text"
          className="search-input"
          placeholder="Search for a city..."
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            setShowDropdown(true);
            if (val.trim().length < 2) {
              setSuggestions([]);
            }
          }}
          onFocus={() => setShowDropdown(true)}
        />
        
        <div className="search-actions">
          {query && (
            <button type="button" className="icon-button" onClick={handleClear} title="Clear search">
              <X size={16} />
            </button>
          )}

          {loading ? (
            <div className="icon-button" style={{ cursor: 'default' }}>
              <Loader2 size={16} className="animate-spin" style={{ animation: 'spinSlow 1s linear infinite' }} />
            </div>
          ) : (
            <button
              type="button"
              className={`icon-button ${isGeoLoading ? 'active' : ''}`}
              onClick={onUseCurrentLocation}
              disabled={isGeoLoading}
              title="Use current location"
            >
              {isGeoLoading ? (
                <Loader2 size={18} className="animate-spin" style={{ animation: 'spinSlow 1s linear infinite' }} />
              ) : (
                <MapPin size={18} />
              )}
            </button>
          )}
        </div>
      </form>

      {/* Autocomplete Dropdown Suggestions list */}
      {showDropdown && suggestions.length > 0 && (
        <div className="suggestions-dropdown">
          {suggestions.map((city, index) => (
            <button
              key={`${city.id || index}-${city.name}`}
              className="suggestion-item"
              type="button"
              onClick={() => handleSelect(city)}
            >
              <div>
                <span style={{ fontWeight: 600 }}>{city.name}</span>
                {city.admin1 && <span style={{ opacity: 0.7 }}>, {city.admin1}</span>}
              </div>
              <span className="suggestion-subtext">{city.country}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
