// SkyCast — InternCircle Project 04
// Open-Meteo is a free weather service. No API key is required.

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const LAST_CITY_KEY = "skycast-last-city";

const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const statusMessage = document.getElementById("status");
const weatherContent = document.getElementById("weather-content");
const forecastGrid = document.getElementById("forecast-grid");

// Weather interpretation codes from Open-Meteo's WMO weather-code table.
const weatherDescriptions = {
  0: { label: "Clear sky", icon: "☀️" },
  1: { label: "Mainly clear", icon: "🌤️" },
  2: { label: "Partly cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁️" },
  45: { label: "Fog", icon: "🌫️" },
  48: { label: "Rime fog", icon: "🌫️" },
  51: { label: "Light drizzle", icon: "🌦️" },
  53: { label: "Drizzle", icon: "🌦️" },
  55: { label: "Heavy drizzle", icon: "🌧️" },
  56: { label: "Freezing drizzle", icon: "🌧️" },
  57: { label: "Heavy freezing drizzle", icon: "🌧️" },
  61: { label: "Light rain", icon: "🌦️" },
  63: { label: "Rain", icon: "🌧️" },
  65: { label: "Heavy rain", icon: "🌧️" },
  66: { label: "Freezing rain", icon: "🌧️" },
  67: { label: "Heavy freezing rain", icon: "🌧️" },
  71: { label: "Light snow", icon: "🌨️" },
  73: { label: "Snow", icon: "🌨️" },
  75: { label: "Heavy snow", icon: "❄️" },
  77: { label: "Snow grains", icon: "❄️" },
  80: { label: "Rain showers", icon: "🌦️" },
  81: { label: "Heavy showers", icon: "🌧️" },
  82: { label: "Violent showers", icon: "⛈️" },
  85: { label: "Snow showers", icon: "🌨️" },
  86: { label: "Heavy snow showers", icon: "❄️" },
  95: { label: "Thunderstorm", icon: "⛈️" },
  96: { label: "Thunderstorm with hail", icon: "⛈️" },
  99: { label: "Severe thunderstorm", icon: "⛈️" }
};

function getWeatherDescription(code) {
  return weatherDescriptions[code] || { label: "Unknown conditions", icon: "🌡️" };
}

function setStatus(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = "status" + (type ? " " + type : "");
}

// Find the first matching city using the Open-Meteo geocoding API.
async function findCity(cityName) {
  const url = GEOCODING_URL + "?name=" + encodeURIComponent(cityName) + "&count=1&language=en&format=json";
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("The city search service is unavailable. Please try again.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Check the spelling and try another city.");
  }

  const city = data.results[0];
  return {
    name: city.name,
    country: city.country || "",
    latitude: city.latitude,
    longitude: city.longitude,
    timezone: city.timezone || "auto"
  };
}

// Get current conditions and five days of forecast information.
async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: latitude,
    longitude: longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    forecast_days: "5",
    timezone: "auto"
  });

  const response = await fetch(FORECAST_URL + "?" + params.toString());

  if (!response.ok) {
    throw new Error("The weather service could not load the forecast. Please try again.");
  }

  return response.json();
}

function formatDate(dateString, options) {
  // Add midday UTC to avoid a date shifting because of the browser timezone.
  return new Date(dateString + "T12:00:00").toLocaleDateString(undefined, options);
}

function renderCurrentWeather(city, weather) {
  const current = weather.current;
  const daily = weather.daily;
  const description = getWeatherDescription(current.weather_code);

  document.getElementById("city-name").textContent =
    city.name + (city.country ? ", " + city.country : "");
  document.getElementById("local-date").textContent =
    formatDate(current.time.slice(0, 10), { weekday: "long", day: "numeric", month: "long" });
  document.getElementById("current-icon").textContent = description.icon;
  document.getElementById("temperature").textContent =
    Math.round(current.temperature_2m) + "°";
  document.getElementById("condition").textContent = description.label;
  document.getElementById("feels-like").textContent =
    "Feels like " + Math.round(current.apparent_temperature) + "°C";
  document.getElementById("wind-speed").textContent =
    Math.round(current.wind_speed_10m);
  document.getElementById("humidity").textContent =
    Math.round(current.relative_humidity_2m);
  document.getElementById("today-high").textContent =
    Math.round(daily.temperature_2m_max[0]);
  document.getElementById("today-low").textContent =
    Math.round(daily.temperature_2m_min[0]);
}

function renderForecast(weather) {
  const daily = weather.daily;
  forecastGrid.replaceChildren();

  // The first forecast date is today; show the next five calendar days.
  for (let index = 0; index < daily.time.length; index += 1) {
    const description = getWeatherDescription(daily.weather_code[index]);

    const card = document.createElement("article");
    card.className = "forecast-card";

    const day = document.createElement("p");
    day.className = "forecast-day";
    day.textContent = index === 0
      ? "Today"
      : formatDate(daily.time[index], { weekday: "short" });

    const icon = document.createElement("div");
    icon.className = "forecast-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = description.icon;

    const condition = document.createElement("p");
    condition.className = "forecast-condition";
    condition.textContent = description.label;

    const temperatures = document.createElement("div");
    temperatures.className = "forecast-temps";

    const high = document.createElement("span");
    high.textContent = Math.round(daily.temperature_2m_max[index]) + "°";

    const low = document.createElement("span");
    low.className = "low";
    low.textContent = Math.round(daily.temperature_2m_min[index]) + "°";

    temperatures.append(high, low);
    card.append(day, icon, condition, temperatures);
    forecastGrid.append(card);
  }
}

async function searchWeather(cityName) {
  const cleanName = cityName.trim();

  if (!cleanName) {
    setStatus("Please type a city name before searching.", "error");
    cityInput.focus();
    return;
  }

  if (cleanName.length < 2) {
    setStatus("Please enter at least two letters for the city name.", "error");
    cityInput.focus();
    return;
  }

  searchButton.disabled = true;
  searchButton.querySelector("span:first-child").textContent = "Loading";
  weatherContent.hidden = true;
  setStatus("Finding " + cleanName + " and loading live weather…");

  try {
    const city = await findCity(cleanName);
    const weather = await getWeather(city.latitude, city.longitude);

    renderCurrentWeather(city, weather);
    renderForecast(weather);
    weatherContent.hidden = false;
    setStatus("Live weather loaded successfully.", "success");

    // Remember the last successful city so it can be restored next time.
    localStorage.setItem(LAST_CITY_KEY, city.name);
    cityInput.value = city.name;
  } catch (error) {
    // Show a friendly message instead of leaving the user with a blank page.
    if (error instanceof TypeError) {
      setStatus("Network problem. Check your internet connection and try again.", "error");
    } else {
      setStatus(error.message || "Something went wrong. Please try again.", "error");
    }
  } finally {
    searchButton.disabled = false;
    searchButton.querySelector("span:first-child").textContent = "Search";
  }
}

form.addEventListener("submit", function(event) {
  event.preventDefault();
  searchWeather(cityInput.value);
});

// Restore the last city on a new visit. This does not send requests on every keystroke.
const savedCity = localStorage.getItem(LAST_CITY_KEY);
if (savedCity) {
  cityInput.value = savedCity;
  searchWeather(savedCity);
}
