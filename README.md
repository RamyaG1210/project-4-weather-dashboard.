# InternCircle Project 04 — Live Weather Dashboard with Fetch API
**Created by: Ramya G**

## Project overview
A responsive weather dashboard that searches for a city, fetches live weather data and displays current conditions plus a five-day forecast.

## Technologies
- HTML5
- CSS3 (Grid, Flexbox, responsive media queries and transitions)
- JavaScript (async/await, Fetch API, DOM manipulation)
- Open-Meteo Geocoding API and Forecast API
- LocalStorage

No API key is required.

## Files
- `index.html` — accessible page structure
- `style.css` — dark responsive dashboard styling
- `app.js` — city lookup, API requests, weather-code mapping, rendering, validation and error handling

## Run locally
1. Extract the ZIP file.
2. Open the `ramya-project-4-weather-dashboard` folder in VS Code.
3. Install the **Live Server** extension if it is not already installed.
4. Right-click `index.html`.
5. Choose **Open with Live Server**.
6. Search for a city such as Chennai, Pune, London or Coimbatore.

You need an internet connection because the app requests live data from Open-Meteo.

## How it works
1. The form checks that the city input is not empty and contains at least two characters.
2. `findCity()` calls the Open-Meteo Geocoding API and gets a city's latitude and longitude.
3. `getWeather()` uses those coordinates to request current conditions and five days of daily forecast data.
4. `getWeatherDescription()` maps WMO weather codes to a readable label and icon.
5. `renderCurrentWeather()` fills the current weather panel.
6. `renderForecast()` creates five forecast cards using `createElement()` and `textContent`.
7. Loading, empty input, unknown city and network errors are shown in the status area.
8. The last successfully searched city is stored in LocalStorage and restored next time.

## Test checklist
- Search for Chennai.
- Search for Pune.
- Search for London.
- Submit an empty input and check the validation message.
- Search for `zzzznotacity` and check the City not found message.
- Turn off internet briefly and test the network error message.
- Reload the page and confirm the last successful city is restored.
- Check the five forecast cards.
- Resize the browser to a phone width (around 360px).
- Confirm the Search button is disabled while a request is loading.

## API references
- Geocoding: https://open-meteo.com/en/docs/geocoding-api
- Forecast: https://open-meteo.com/en/docs

## Submission
The learner guide asks for:
- A public live app link
- A public source-code link
- A short note explaining how errors are handled

Publish the project with GitHub Pages. In your InternCircle dashboard, open **My Tasks**, select Project 04, and submit the links and note requested by your mentor.

## Error handling note
The app validates empty and very short city names before making a request. It checks `response.ok` before reading API data, reports unknown cities with a clear message, catches network failures and displays a friendly message. The Search button is disabled while requests are running and is re-enabled in a `finally` block.
