/**
 * Weather API Utility
 * Wraps calls to the weather service (OpenWeatherMap compatible).
 * 
 * Requires environment variables:
 * - WEATHER_API_BASE_URL
 * - WEATHER_API_KEY
 */

const BASE_URL = import.meta.env.VITE_WEATHER_API_BASE_URL;
const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

/**
 * Helper to build the query string based on input parameters.
 * @param {string|object} query - City name (string) or { lat, lon } object.
 * @returns {URLSearchParams}
 */
const buildQueryParams = (query) => {
  const params = new URLSearchParams({
    appid: API_KEY,
    units: 'metric', // Default to metric
  });

  if (typeof query === 'string') {
    params.append('q', query);
  } else if (typeof query === 'object' && query.lat && query.lon) {
    params.append('lat', query.lat);
    params.append('lon', query.lon);
  } else {
    throw new Error('Invalid query parameters. Provide a city name string or { lat, lon } object.');
  }

  return params;
};

/**
 * Generic fetch wrapper with error handling.
 * @param {string} endpoint 
 * @param {URLSearchParams} params 
 * @returns {Promise<any>}
 */
const fetchWeatherData = async (endpoint, params) => {
  if (!BASE_URL || !API_KEY) {
    throw new Error('Missing API configuration. Check WEATHER_API_BASE_URL and WEATHER_API_KEY.');
  }

  const url = `${BASE_URL}/${endpoint}?${params.toString()}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Weather API Request Failed [${endpoint}]:`, error);
    throw error;
  }
};

/**
 * Get current weather data.
 * @param {string|{lat: number, lon: number}} location - City name or coordinates.
 * @returns {Promise<object>} Weather data.
 */
export const getCurrentWeather = async (location) => {
  const params = buildQueryParams(location);
  return fetchWeatherData('weather', params);
};

/**
 * Get weather forecast.
 * @param {string|{lat: number, lon: number}} location - City name or coordinates.
 * @returns {Promise<object>} Forecast data.
 */
export const getForecast = async (location) => {
  const params = buildQueryParams(location);
  return fetchWeatherData('forecast', params);
};
