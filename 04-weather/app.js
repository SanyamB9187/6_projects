// ============================================================
// WEATHER APPLICATION — app.js
// ============================================================
// CORE CONCEPTS COVERED:
//   - fetch() API for HTTP requests
//   - async / await for handling Promises
//   - try / catch for error handling
//   - JSON parsing
//   - Showing/hiding UI states (loading, error, result)
// ============================================================

// ── 1. CONFIG ─────────────────────────────────────────────
// ⚠️  REPLACE 'YOUR_API_KEY' with a real key from:
//     https://openweathermap.org/api  (free tier is enough)
const API_KEY  = 'YOUR_API_KEY';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// ── 2. DOM REFERENCES ─────────────────────────────────────
const cityInput   = document.getElementById('cityInput');
const searchBtn   = document.getElementById('searchBtn');
const errorBox    = document.getElementById('errorBox');
const errorText   = document.getElementById('errorText');
const loading     = document.getElementById('loading');
const weatherCard = document.getElementById('weatherCard');

// Output elements inside the weather card
const cityName    = document.getElementById('cityName');
const countryCode = document.getElementById('countryCode');
const weatherIcon = document.getElementById('weatherIcon');
const temperature = document.getElementById('temperature');
const description = document.getElementById('description');
const humidity    = document.getElementById('humidity');
const windSpeed   = document.getElementById('windSpeed');
const feelsLike   = document.getElementById('feelsLike');
const minMax      = document.getElementById('minMax');

// ── 3. UI STATE HELPERS ───────────────────────────────────
// These helper functions manage which UI panel is visible.
// Only one panel should be visible at a time.

function showLoading() {
  errorBox.classList.add('hidden');
  weatherCard.classList.add('hidden');
  loading.classList.remove('hidden');
}

function showError(message) {
  loading.classList.add('hidden');
  weatherCard.classList.add('hidden');
  errorText.textContent = message;
  errorBox.classList.remove('hidden');
}

function showWeatherCard() {
  loading.classList.add('hidden');
  errorBox.classList.add('hidden');
  weatherCard.classList.remove('hidden');
}

function hideAll() {
  loading.classList.add('hidden');
  errorBox.classList.add('hidden');
  weatherCard.classList.add('hidden');
}

// ── 4. WEATHER EMOJI MAPPER ──────────────────────────────
// OpenWeatherMap returns an icon code (e.g. "01d" = clear day).
// We map those to emoji for a cleaner display.
function getWeatherEmoji(iconCode) {
  const map = {
    '01d': '☀️',  '01n': '🌙',
    '02d': '⛅',  '02n': '☁️',
    '03d': '☁️',  '03n': '☁️',
    '04d': '☁️',  '04n': '☁️',
    '09d': '🌧️', '09n': '🌧️',
    '10d': '🌦️', '10n': '🌧️',
    '11d': '⛈️', '11n': '⛈️',
    '13d': '❄️',  '13n': '❄️',
    '50d': '🌫️', '50n': '🌫️',
  };
  return map[iconCode] || '🌡️';
}

// ── 5. MAIN FETCH FUNCTION ────────────────────────────────
// This is the heart of the weather app.
//
// WHAT IS async/await?
// JavaScript is single-threaded. Network requests take time.
// Instead of blocking everything while waiting, we use Promises.
// async/await is "syntactic sugar" over Promises — it lets us
// write async code that READS like synchronous code.
//
// async function = a function that always returns a Promise.
// await          = "pause here until this Promise resolves".

async function fetchWeather(city) {
  // Build the full URL with query parameters
  // encodeURIComponent ensures city names with spaces/special
  // chars are safely encoded (e.g. "New York" → "New%20York")
  const url = `${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

  showLoading(); // Switch UI to loading state

  // ── try/catch: wrap all risky operations ──
  // try  = attempt this code
  // catch = if anything throws an error, handle it here
  // This prevents the app from crashing on network errors or bad API responses
  try {
    // fetch() returns a Promise that resolves to a Response object.
    // We await it — execution pauses here until the HTTP response arrives.
    const response = await fetch(url);

    // response.ok is true for status codes 200–299.
    // A 404 (city not found) has response.ok === false.
    if (!response.ok) {
      if (response.status === 404) {
        showError('City not found. Please check the spelling.');
      } else if (response.status === 401) {
        showError('Invalid API key. Please update app.js with your key.');
      } else {
        showError(`Error ${response.status}: Something went wrong.`);
      }
      return; // Stop execution — don't try to parse the response
    }

    // response.json() parses the body text as JSON.
    // It also returns a Promise, so we await it too.
    const data = await response.json();

    // Pass the parsed data object to our display function
    displayWeather(data);

  } catch (error) {
    // This catch block runs if:
    //   - The network request failed entirely (no internet)
    //   - response.json() failed (malformed JSON)
    //   - Any other unexpected error inside the try block
    console.error('Fetch error:', error);
    showError('Network error. Please check your connection.');
  }
}

// ── 6. DISPLAY WEATHER DATA ───────────────────────────────
// Takes the raw API response object and populates the UI.
// The OpenWeatherMap response shape:
// {
//   name: "London",
//   sys: { country: "GB" },
//   main: { temp, feels_like, humidity, temp_min, temp_max },
//   wind: { speed },
//   weather: [ { description, icon } ]
// }
function displayWeather(data) {
  // Destructure the data object for cleaner access
  const { name, sys, main, wind, weather } = data;

  // weather is an array — we always use weather[0]
  const condition = weather[0];

  // Populate DOM elements
  cityName.textContent    = name;
  countryCode.textContent = sys.country;
  weatherIcon.textContent = getWeatherEmoji(condition.icon);
  temperature.textContent = `${Math.round(main.temp)}°C`;
  description.textContent = condition.description;
  humidity.textContent    = `${main.humidity}%`;
  windSpeed.textContent   = `${main.wind_speed || wind.speed} m/s`;
  feelsLike.textContent   = `${Math.round(main.feels_like)}°C`;
  minMax.textContent      = `${Math.round(main.temp_min)}° / ${Math.round(main.temp_max)}°`;

  showWeatherCard(); // Switch UI to show the card
}

// ── 7. TRIGGER SEARCH ────────────────────────────────────
function triggerSearch() {
  const city = cityInput.value.trim();

  if (!city) {
    showError('Please enter a city name.');
    return;
  }

  fetchWeather(city);
}

// ── 8. EVENT LISTENERS ────────────────────────────────────
searchBtn.addEventListener('click', triggerSearch);

// Allow pressing Enter in the input to trigger search
cityInput.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') triggerSearch();
});

// Hide error when user starts re-typing
cityInput.addEventListener('input', function() {
  if (errorBox.classList.contains('hidden') === false) {
    hideAll();
  }
});

// ── 9. DEMO MODE (no API key) ─────────────────────────────
// If no API key is set, show mock data so the UI is demonstrable.
// Remove this block once you have a real API key.
if (API_KEY === 'YOUR_API_KEY') {
  const mockData = {
    name: "London",
    sys: { country: "GB" },
    main: { temp: 18, feels_like: 16, humidity: 72, temp_min: 14, temp_max: 21 },
    wind: { speed: 4.5 },
    weather: [{ description: "partly cloudy", icon: "02d" }]
  };
  displayWeather(mockData);
}
