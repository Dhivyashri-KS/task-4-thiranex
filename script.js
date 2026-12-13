// Get HTML elements
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");

const cityName = document.getElementById("city-name");
const temperature = document.getElementById("temperature");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const weatherCondition = document.getElementById("weather-condition");
const errorMessage = document.getElementById("error-message");

// Search weather when button is clicked
searchBtn.addEventListener("click", getWeather);

// Search weather when Enter is pressed
cityInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        getWeather();
    }
});

// Main weather function
async function getWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        errorMessage.textContent = "Please enter a city name!";
        return;
    }

    errorMessage.textContent = "";
    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    try {

        // Step 1: Get city coordinates
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("Unable to connect to the server.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please enter a valid city name.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Step 2: Fetch weather information
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`
        );

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather information.");
        }

        const weatherData = await weatherResponse.json();

        // Step 3: Process JSON data
        const current = weatherData.current;

        // Step 4: Display weather information
        cityName.textContent = location.name + 
            (location.country ? ", " + location.country : "");

        temperature.textContent = current.temperature_2m + "°C";

        humidity.textContent = current.relative_humidity_2m + "%";

        windSpeed.textContent = current.wind_speed_10m + " km/h";

        weatherCondition.textContent = getWeatherCondition(
            current.weather_code
        );

    } catch (error) {

        errorMessage.textContent = error.message;

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }
}

// Convert weather codes into descriptions
function getWeatherCondition(code) {

    if (code === 0) return "Clear Sky";

    if ([1, 2, 3].includes(code)) return "Partly Cloudy";

    if ([45, 48].includes(code)) return "Foggy";

    if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";

    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return "Rainy";
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return "Snowy";
    }

    if ([95, 96, 99].includes(code)) return "Thunderstorm";

    return "Unknown Weather";
}