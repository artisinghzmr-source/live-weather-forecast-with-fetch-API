
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const weatherCodes = {
    0: ["Clear Sky", "☀️"],
    1: ["Mainly Clear", "🌤️"],
    2: ["Partly Cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Foggy", "🌫️"],
    48: ["Foggy", "🌫️"],
    51: ["Drizzle", "🌦️"],
    61: ["Rain", "🌧️"],
    63: ["Moderate Rain", "🌧️"],
    65: ["Heavy Rain", "🌧️"],
    71: ["Snow", "❄️"],
    80: ["Rain Showers", "🌦️"],
    95: ["Thunderstorm", "⛈️"]
};

// Fetch city coordinates
async function getWeather(city) {

    try {
        message.textContent = "Loading weather...";

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found!");
        }

        const place = geoData.results[0];

        // Fetch weather data
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=7&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather data unavailable.");
        }

        const weatherData = await weatherResponse.json();

        displayWeather(place, weatherData);

        message.textContent = "";

    } catch (error) {
        message.textContent = error.message;
    }
}

// Display current weather and forecast
function displayWeather(place, data) {

    const current = data.current;

    const condition = weatherCodes[current.weather_code] ||
        ["Unknown Weather", "🌡️"];

    document.getElementById("cityName").textContent =
        place.name + ", " + place.country;

    document.getElementById("temperature").textContent =
        current.temperature_2m + "°C";

    document.getElementById("description").textContent =
        condition[0];

    document.getElementById("weatherIcon").textContent =
        condition[1];

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("wind").textContent =
        current.wind_speed_10m + " km/h";

    // Seven-day forecast
    const forecastList = document.getElementById("forecastList");

    forecastList.innerHTML = "";

    data.daily.time.forEach((date, index) => {

        const code = data.daily.weather_code[index];

        const info = weatherCodes[code] ||
            ["Unknown", "🌡️"];

        const day = document.createElement("div");

        day.className = "forecast-day";

        day.innerHTML = `
            <span>${date}</span>
            <span>${info[1]} ${info[0]}</span>
            <span>
                ${data.daily.temperature_2m_max[index]}° /
                ${data.daily.temperature_2m_min[index]}°
            </span>
        `;

        forecastList.appendChild(day);
    });
}

// Button click event
searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name!";
        return;
    }

    getWeather(city);
});

// Enter key event
cityInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        searchBtn.click();
    }

});

// Default city
getWeather("Kanpur");
