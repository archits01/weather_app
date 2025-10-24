// Weather App JavaScript - Beginner Friendly Explanations

// ===== GLOBAL VARIABLES =====
// These store important data that we need throughout the app

let currentWeatherData = null; // Stores all weather data from the API
let currentUnits = 'metric'; // Tracks if we're using Celsius or Fahrenheit
let currentCity = 'Berlin'; // Default city name
let currentCountry = 'Germany'; // Default country name
let currentCoordinates = { lat: 52.52, lng: 13.41 }; // Default coordinates (Berlin)

// ===== WEATHER CODE MAPPING =====
// The weather API returns numbers (0, 1, 2, etc.) but we need to show icons and descriptions
// This object maps each number to the right icon and description

const weatherCodes = {
  0: { description: 'Clear sky', icon: 'icon-sunny.webp' },
  1: { description: 'Mainly clear', icon: 'icon-partly-cloudy.webp' },
  2: { description: 'Partly cloudy', icon: 'icon-partly-cloudy.webp' },
  3: { description: 'Overcast', icon: 'icon-overcast.webp' },
  45: { description: 'Fog', icon: 'icon-fog.webp' },
  48: { description: 'Fog', icon: 'icon-fog.webp' },
  51: { description: 'Light drizzle', icon: 'icon-drizzle.webp' },
  53: { description: 'Moderate drizzle', icon: 'icon-drizzle.webp' },
  55: { description: 'Dense drizzle', icon: 'icon-drizzle.webp' },
  61: { description: 'Slight rain', icon: 'icon-rain.webp' },
  63: { description: 'Moderate rain', icon: 'icon-rain.webp' },
  65: { description: 'Heavy rain', icon: 'icon-rain.webp' },
  71: { description: 'Slight snow', icon: 'icon-snow.webp' },
  73: { description: 'Moderate snow', icon: 'icon-snow.webp' },
  75: { description: 'Heavy snow', icon: 'icon-snow.webp' },
  95: { description: 'Thunderstorm', icon: 'icon-storm.webp' },
  96: { description: 'Thunderstorm with hail', icon: 'icon-storm.webp' },
  99: { description: 'Heavy thunderstorm', icon: 'icon-storm.webp' }
};

// ===== DOM ELEMENTS =====
// These variables store references to HTML elements so we can change them with JavaScript

const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const unitsBtn = document.getElementById('units-btn');
const unitsDropdown = document.getElementById('units-dropdown');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const retryBtn = document.getElementById('retry-btn');

// Weather display elements
const cityName = document.getElementById('city-name');
const currentDate = document.getElementById('current-date');
const weatherIcon = document.getElementById('weather-icon');
const temperature = document.getElementById('temperature');
const temperatureUnit = document.getElementById('temperature-unit');
const feelsLike = document.getElementById('feels-like');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const precipitation = document.getElementById('precipitation');
const dailyForecast = document.getElementById('daily-forecast');
const hourlyForecast = document.getElementById('hourly-forecast');
const daySelector = document.getElementById('day-selector');

// ===== EVENT LISTENERS =====
// These listen for user actions (clicks, typing, etc.) and run functions when they happen

// When page loads, get weather for default city
document.addEventListener('DOMContentLoaded', function() {
  console.log('Weather app loaded!');
  getWeatherData(currentCoordinates.lat, currentCoordinates.lng);
});

// When user clicks search button
searchBtn.addEventListener('click', handleSearch);

// When user presses Enter in search box
searchInput.addEventListener('keypress', function(event) {
  if (event.key === 'Enter') {
    handleSearch();
  }
});

// When user clicks units button
unitsBtn.addEventListener('click', toggleUnitsDropdown);

// When user clicks outside units dropdown, close it
document.addEventListener('click', function(event) {
  if (!unitsBtn.contains(event.target) && !unitsDropdown.contains(event.target)) {
    unitsDropdown.classList.remove('show');
    unitsBtn.classList.remove('active');
  }
});

// When user selects a unit option
document.querySelectorAll('.unit-option').forEach(option => {
  option.addEventListener('click', function() {
    const unit = this.dataset.unit;
    const type = this.dataset.type;
    selectUnit(unit, type);
  });
});

// When user changes day in hourly forecast
daySelector.addEventListener('change', function() {
  updateHourlyForecast();
});

// When user clicks retry button
retryBtn.addEventListener('click', function() {
  hideError();
  getWeatherData(currentCoordinates.lat, currentCoordinates.lng);
});

// ===== SEARCH FUNCTIONALITY =====

async function handleSearch() {
  const cityName = searchInput.value.trim();
  
  if (!cityName) {
    console.log('Please enter a city name');
    return;
  }
  
  console.log(`Searching for: ${cityName}`);
  showSearchProgress();
  
  try {
    // Step 1: Convert city name to coordinates using geocoding API
    const coordinates = await getCityCoordinates(cityName);
    
    if (coordinates) {
      // Step 2: Get weather data using coordinates
      await getWeatherData(coordinates.lat, coordinates.lng);
      currentCity = coordinates.name;
      currentCountry = coordinates.country;
      currentCoordinates = coordinates;
      showSuccessMessage(`Weather data loaded for ${coordinates.name}, ${coordinates.country}`);
    } else {
      hideSearchProgress();
      showNoResults();
    }
  } catch (error) {
    console.error('Search error:', error);
    hideSearchProgress();
    showError('Failed to search for city. Please try again.');
  }
}

// This function converts a city name to latitude and longitude coordinates
async function getCityCoordinates(cityName) {
  try {
    console.log('Getting coordinates for:', cityName);
    
    // Call the geocoding API
    const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`);
    
    if (!response.ok) {
      throw new Error('Geocoding API failed');
    }
    
    const data = await response.json();
    console.log('Geocoding response:', data);
    
    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      return {
        lat: result.latitude,
        lng: result.longitude,
        name: result.name,
        country: result.country
      };
    } else {
      return null; // City not found
    }
  } catch (error) {
    console.error('Geocoding error:', error);
    throw error;
  }
}

// ===== WEATHER DATA FETCHING =====

async function getWeatherData(lat, lng) {
  try {
    console.log(`Getting weather for coordinates: ${lat}, ${lng}`);
    showLoading();
    
    // Build the API URL with all the data we need
    const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,weathercode,relativehumidity_2m,apparent_temperature,windspeed_10m,precipitation&hourly=temperature_2m,weathercode&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`;
    
    console.log('API URL:', apiUrl);
    
    // Make the API request
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      throw new Error('Weather API failed');
    }
    
    // Convert response to JavaScript object
    const data = await response.json();
    console.log('Weather data received:', data);
    
    // Store the data globally so we can use it later
    currentWeatherData = data;
    
    // Hide loading and display the weather
    hideLoading();
    hideSearchProgress();
    displayWeather();
    
  } catch (error) {
    console.error('Weather fetch error:', error);
    hideLoading();
    hideSearchProgress();
    showError('Failed to get weather data. Please try again.');
  }
}

// ===== DISPLAY WEATHER DATA =====

function displayWeather() {
  if (!currentWeatherData) {
    console.log('No weather data to display');
    return;
  }
  
  console.log('Displaying weather data');
  
  // Update today's weather card
  updateTodayCard();
  
  // Update weather details
  updateWeatherDetails();
  
  // Update daily forecast
  updateDailyForecast();
  
  // Update hourly forecast
  updateHourlyForecast();
}

function updateTodayCard() {
  const current = currentWeatherData.current;
  const currentTime = new Date(current.time);
  
  // Update city name and date with country
  cityName.textContent = `${currentCity}, ${currentCountry}`;
  currentDate.textContent = formatDate(currentTime);
  
  // Update weather icon and temperature
  const weatherCode = current.weathercode;
  const weatherInfo = weatherCodes[weatherCode] || weatherCodes[0];
  
  weatherIcon.src = `./assets/images/${weatherInfo.icon}`;
  weatherIcon.alt = weatherInfo.description;
  
  // Convert and display temperature
  const temp = convertTemperature(current.temperature_2m);
  temperature.textContent = Math.round(temp);
  temperatureUnit.textContent = currentUnits === 'metric' ? '°C' : '°F';
}

function updateWeatherDetails() {
  const current = currentWeatherData.current;
  
  // Feels like temperature
  const feelsLikeTemp = convertTemperature(current.apparent_temperature);
  feelsLike.textContent = `${Math.round(feelsLikeTemp)}${currentUnits === 'metric' ? '°C' : '°F'}`;
  
  // Humidity
  humidity.textContent = `${Math.round(current.relativehumidity_2m)}%`;
  
  // Wind speed
  const windSpeed = convertWindSpeed(current.windspeed_10m);
  wind.textContent = `${Math.round(windSpeed)} ${currentUnits === 'metric' ? 'km/h' : 'mph'}`;
  
  // Precipitation
  const precip = convertPrecipitation(current.precipitation);
  precipitation.textContent = `${precip.toFixed(1)} ${currentUnits === 'metric' ? 'mm' : 'in'}`;
}

function updateDailyForecast() {
  // Clear existing forecast
  dailyForecast.innerHTML = '';
  
  const daily = currentWeatherData.daily;
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  // Create forecast cards for next 7 days
  for (let i = 0; i < 7; i++) {
    const dayCard = document.createElement('div');
    dayCard.className = 'daily-card';
    
    const date = new Date(daily.time[i]);
    const dayName = dayNames[date.getDay()];
    const weatherCode = daily.weathercode[i];
    const weatherInfo = weatherCodes[weatherCode] || weatherCodes[0];
    
    const highTemp = convertTemperature(daily.temperature_2m_max[i]);
    const lowTemp = convertTemperature(daily.temperature_2m_min[i]);
    
    dayCard.innerHTML = `
      <div class="daily-day">${dayName}</div>
      <img src="./assets/images/${weatherInfo.icon}" alt="${weatherInfo.description}" class="daily-icon">
      <div class="daily-temps">
        <span class="daily-high">${Math.round(highTemp)}°</span>
        <span class="daily-low">${Math.round(lowTemp)}°</span>
      </div>
    `;
    
    dailyForecast.appendChild(dayCard);
  }
}

function updateHourlyForecast() {
  // Clear existing forecast
  hourlyForecast.innerHTML = '';
  
  const selectedDay = parseInt(daySelector.value);
  const hourly = currentWeatherData.hourly;
  
  // Get hours for selected day (24 hours starting from selected day)
  const startHour = selectedDay * 24;
  const endHour = startHour + 24;
  
  // Create hourly items
  for (let i = startHour; i < endHour && i < hourly.time.length; i++) {
    const hourItem = document.createElement('div');
    hourItem.className = 'hourly-item';
    
    const time = new Date(hourly.time[i]);
    const timeString = time.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      hour12: true 
    });
    
    const weatherCode = hourly.weathercode[i];
    const weatherInfo = weatherCodes[weatherCode] || weatherCodes[0];
    const temp = convertTemperature(hourly.temperature_2m[i]);
    
    hourItem.innerHTML = `
      <div class="hourly-time">${timeString}</div>
      <img src="./assets/images/${weatherInfo.icon}" alt="${weatherInfo.description}" class="hourly-icon">
      <div class="hourly-temp">${Math.round(temp)}°</div>
    `;
    
    hourlyForecast.appendChild(hourItem);
  }
}

// ===== UNITS CONVERSION =====

function convertTemperature(celsius) {
  if (currentUnits === 'imperial') {
    return (celsius * 9/5) + 32; // Convert to Fahrenheit
  }
  return celsius; // Keep Celsius
}

function convertWindSpeed(kmh) {
  if (currentUnits === 'imperial') {
    return kmh * 0.621371; // Convert to mph
  }
  return kmh; // Keep km/h
}

function convertPrecipitation(mm) {
  if (currentUnits === 'imperial') {
    return mm * 0.0393701; // Convert to inches
  }
  return mm; // Keep mm
}

// ===== UNITS TOGGLE =====

function toggleUnitsDropdown() {
  unitsDropdown.classList.toggle('show');
  unitsBtn.classList.toggle('active');
}

function selectUnit(unit, type) {
  console.log(`Selected ${unit} for ${type}`);
  
  // Update active states
  document.querySelectorAll('.unit-option').forEach(option => {
    option.classList.remove('active');
  });
  
  // Mark selected options as active
  document.querySelectorAll(`[data-unit="${unit}"]`).forEach(option => {
    option.classList.add('active');
  });
  
  // Update global units
  currentUnits = unit;
  
  // Close dropdown
  unitsDropdown.classList.remove('show');
  unitsBtn.classList.remove('active');
  
  // Refresh display with new units
  if (currentWeatherData) {
    displayWeather();
  }
}

// ===== UTILITY FUNCTIONS =====

function formatDate(date) {
  const options = { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'short' 
  };
  return date.toLocaleDateString('en-US', options);
}

function showLoading() {
  loading.style.display = 'flex';
  document.getElementById('loading-details').style.display = 'block';
  document.getElementById('loading-daily').style.display = 'block';
  document.getElementById('loading-hourly').style.display = 'block';
  error.style.display = 'none';
  hideNoResults();
}

function hideLoading() {
  loading.style.display = 'none';
  document.getElementById('loading-details').style.display = 'none';
  document.getElementById('loading-daily').style.display = 'none';
  document.getElementById('loading-hourly').style.display = 'none';
  hideNoResults();
}

function showError(message) {
  error.style.display = 'block';
  error.querySelector('p').textContent = message;
  loading.style.display = 'none';
  document.getElementById('loading-details').style.display = 'none';
  document.getElementById('loading-daily').style.display = 'none';
  document.getElementById('loading-hourly').style.display = 'none';
  hideNoResults();
}

function hideError() {
  error.style.display = 'none';
  loading.style.display = 'none';
  document.getElementById('loading-details').style.display = 'none';
  document.getElementById('loading-daily').style.display = 'none';
  document.getElementById('loading-hourly').style.display = 'none';
}

function showNoResults() {
  hideLoading();
  hideError();
  document.getElementById('no-results').style.display = 'block';
  
  // Hide no results after 3 seconds
  setTimeout(() => {
    document.getElementById('no-results').style.display = 'none';
  }, 3000);
}

function hideNoResults() {
  document.getElementById('no-results').style.display = 'none';
}

function showSearchProgress() {
  document.getElementById('search-progress').style.display = 'flex';
  hideNoResults();
}

function hideSearchProgress() {
  document.getElementById('search-progress').style.display = 'none';
}

function showSuccessMessage(message) {
  // Create a temporary success message
  const successDiv = document.createElement('div');
  successDiv.className = 'success-message';
  successDiv.innerHTML = `
    <img src="./assets/images/icon-checkmark.svg" alt="Success" class="success-icon">
    <p>${message}</p>
  `;
  
  // Add to page
  document.body.appendChild(successDiv);
  
  // Show with animation
  setTimeout(() => {
    successDiv.style.opacity = '1';
    successDiv.style.transform = 'translateY(0)';
  }, 100);
  
  // Hide after 3 seconds
  setTimeout(() => {
    successDiv.style.opacity = '0';
    successDiv.style.transform = 'translateY(-20px)';
    setTimeout(() => {
      if (successDiv.parentNode) {
        successDiv.parentNode.removeChild(successDiv);
      }
    }, 300);
  }, 3000);
}

// ===== CONSOLE LOGGING FOR LEARNING =====
// These help you understand what's happening in the browser console

console.log('Weather App JavaScript loaded!');
console.log('Available functions:');
console.log('- handleSearch(): Search for a city');
console.log('- getWeatherData(lat, lng): Get weather for coordinates');
console.log('- displayWeather(): Show weather on page');
console.log('- convertTemperature(celsius): Convert temperature units');
console.log('- toggleUnitsDropdown(): Show/hide units menu');

// You can test these functions in the browser console:
// Example: getWeatherData(40.7128, -74.0060) // New York coordinates
