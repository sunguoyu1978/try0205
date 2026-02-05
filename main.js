import { getCurrentWeather } from './src/api/weather.js';

const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('location-btn');
const loadingEl = document.getElementById('loading');
const resultEl = document.getElementById('weather-result');
const errorEl = document.getElementById('error-message');

const cityNameEl = document.getElementById('city-name');
const tempEl = document.getElementById('temperature');
const conditionEl = document.getElementById('description');
const humidityEl = document.getElementById('humidity');
const windEl = document.getElementById('wind-speed');

const favBtn = document.getElementById('fav-btn');
const favoritesListEl = document.getElementById('favorites-list');

// State
let currentCityData = null;
let favorites = [];

// Helper to show/hide elements
const show = (el) => el.classList.remove('hidden');
const hide = (el) => el.classList.add('hidden');

// Load favorites from local storage
const loadFavorites = () => {
  const stored = localStorage.getItem('weather_favorites');
  if (stored) {
    favorites = JSON.parse(stored);
  }
  renderFavorites();
};

const saveFavorites = () => {
  localStorage.setItem('weather_favorites', JSON.stringify(favorites));
  renderFavorites();
};

const renderFavorites = () => {
  favoritesListEl.innerHTML = '';
  
  if (favorites.length === 0) {
    favoritesListEl.innerHTML = '<p class="empty-msg">暂无收藏</p>';
    return;
  }

  favorites.forEach(city => {
    const item = document.createElement('div');
    item.className = 'favorite-item';
    
    const nameSpan = document.createElement('span');
    nameSpan.className = 'favorite-name';
    nameSpan.textContent = city;
    nameSpan.onclick = () => fetchWeather(city); // Click to search

    const deleteBtn = document.createElement('span');
    deleteBtn.className = 'delete-fav';
    deleteBtn.innerHTML = '&times;';
    deleteBtn.onclick = (e) => {
      e.stopPropagation();
      removeFavorite(city);
    };

    item.appendChild(nameSpan);
    item.appendChild(deleteBtn);
    favoritesListEl.appendChild(item);
  });
};

const addFavorite = (city) => {
  if (!favorites.includes(city)) {
    favorites.push(city);
    saveFavorites();
    updateFavButtonState(city);
  }
};

const removeFavorite = (city) => {
  favorites = favorites.filter(c => c !== city);
  saveFavorites();
  // If showing this city currently, update button
  if (currentCityData && currentCityData.name === city) {
    updateFavButtonState(city);
  }
};

const updateFavButtonState = (city) => {
  const isFav = favorites.includes(city);
  if (isFav) {
    favBtn.textContent = '★'; // Filled star
    favBtn.classList.add('active');
  } else {
    favBtn.textContent = '☆'; // Outline star
    favBtn.classList.remove('active');
  }
};

const toggleFavorite = () => {
  if (!currentCityData) return;
  const city = currentCityData.name;
  
  if (favorites.includes(city)) {
    removeFavorite(city);
  } else {
    addFavorite(city);
  }
};

const displayWeather = (data) => {
  currentCityData = data;
  
  cityNameEl.textContent = data.name;
  tempEl.textContent = Math.round(data.main.temp);
  conditionEl.textContent = data.weather[0].description;
  humidityEl.textContent = data.main.humidity;
  windEl.textContent = data.wind.speed;
  
  updateFavButtonState(data.name);
  show(resultEl);
};

const fetchWeather = async (query) => {
  // Reset UI
  hide(resultEl);
  hide(errorEl);
  show(loadingEl);

  try {
    const data = await getCurrentWeather(query);
    displayWeather(data);
  } catch (error) {
    console.error(error);
    errorEl.textContent = `查询失败: ${error.message}`;
    show(errorEl);
    currentCityData = null;
  } finally {
    hide(loadingEl);
  }
};

const handleSearch = () => {
  const city = cityInput.value.trim();
  if (!city) return;
  fetchWeather(city);
};

const handleLocationSearch = () => {
  if (!navigator.geolocation) {
    errorEl.textContent = '您的浏览器不支持地理位置定位';
    show(errorEl);
    return;
  }

  // Reset UI and show loading
  hide(resultEl);
  hide(errorEl);
  show(loadingEl);

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude: lat, longitude: lon } = position.coords;
      fetchWeather({ lat, lon });
    },
    (error) => {
      hide(loadingEl);
      let msg = '定位失败';
      switch (error.code) {
        case error.PERMISSION_DENIED:
          msg = '您拒绝了定位权限，请手动输入城市名称';
          break;
        case error.POSITION_UNAVAILABLE:
          msg = '无法获取您的位置信息';
          break;
        case error.TIMEOUT:
          msg = '获取位置超时';
          break;
      }
      errorEl.textContent = msg;
      show(errorEl);
    }
  );
};

// Event Listeners
searchBtn.addEventListener('click', handleSearch);
locationBtn.addEventListener('click', handleLocationSearch);
favBtn.addEventListener('click', toggleFavorite);

cityInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    handleSearch();
  }
});

// Init
loadFavorites();
