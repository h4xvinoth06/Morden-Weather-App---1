const openWeatherKey = "97c2c0831b9cdcc1def5bfa6813adc1e";
const unsplashKey = ""; // Optional: add your Unsplash API key
const newsApiKey = ""; // Optional: add your NewsAPI.org key
const timezoneApiKey = ""; // Optional: add your TimezoneDB API key
const translateApiUrl = "https://libretranslate.com/translate";

const cityInput = document.getElementById("city");
const themeToggle = document.getElementById("themeToggle");
const loader = document.getElementById("loader");
const forecastCards = document.getElementById("forecastCards");
const timezoneName = document.getElementById("timezoneName");
const timezoneDetails = document.getElementById("timezoneDetails");
const airQuality = document.getElementById("airQuality");
const airDetails = document.getElementById("airDetails");
const unsplashImage = document.getElementById("unsplashImage");
const translatedDescription = document.getElementById("translatedDescription");
const newsList = document.getElementById("newsList");

window.addEventListener("load", () => {
    initTheme();
    initAutoLocation();
});

themeToggle?.addEventListener("click", toggleTheme);

cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        getWeather();
    }
});

async function getWeather(){
    if (!cityInput.value.trim()) {
        return;
    }
    toggleLoader(true);

    try {
        const city =
        document.getElementById("city").value;

        // Weather API URL

        const url =
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${openWeatherKey}&units=metric`;

        // Fetch Weather Data

        const response =
        await fetch(url);

        // Convert to JSON

        const data =
        await response.json();

        console.log(data);

        // Update Data

        document.getElementById("cityName").innerText =
        data.name;

        document.getElementById("country").innerText =
        data.sys.country;

        document.getElementById("temp").innerText =
        Math.round(data.main.temp) + "°C";

        document.getElementById("description").innerText =
        data.weather[0].description;

        document.getElementById("humidity").innerText =
        data.main.humidity + "%";

        document.getElementById("wind").innerText =
        data.wind.speed + " km/h";

        document.getElementById("feelsLike").innerText =
        Math.round(data.main.feels_like) + "°C";

        document.getElementById("pressure").innerText =
        data.main.pressure + " hPa";

        document.getElementById("dateTime").innerText =
        formatDateTime(data.dt, data.timezone);

        document.getElementById("sunrise").innerText =
        formatTime(data.sys.sunrise, data.timezone);

        document.getElementById("sunset").innerText =
        formatTime(data.sys.sunset, data.timezone);

        // Get State Information

        getLocationDetails(
            data.coord.lat,
            data.coord.lon
        );

        // Air pollution

        getAirQuality(data.coord.lat, data.coord.lon);

        // Time zone details

        getTimezone(data.coord.lat, data.coord.lon, data.timezone);

        // Unsplash photo

        getUnsplashImage(data.name, data.weather[0].main);

        // Translate description

        translateDescription(data.weather[0].description);

        // News headlines

        getNews(data.name);

        // Update Forecast

        getForecast(data.coord.lat, data.coord.lon);

        // Change Weather Icon

        changeIcon(
            data.weather[0].main
        );
    } finally {
        toggleLoader(false);
    }
}

async function initAutoLocation(){
    if (!navigator.geolocation) {
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            fetchWeatherByCoords(latitude, longitude);
        },
        () => {
            // Silent fail if user denies location access
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 600000
        }
    );
}

async function fetchWeatherByCoords(lat, lon){
    toggleLoader(true);

    try {
        const url =
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${openWeatherKey}&units=metric`;

        const response =
        await fetch(url);

        const data =
        await response.json();

        document.getElementById("cityName").innerText =
        data.name;

        document.getElementById("country").innerText =
        data.sys.country;

        document.getElementById("temp").innerText =
        Math.round(data.main.temp) + "°C";

        document.getElementById("description").innerText =
        data.weather[0].description;

        document.getElementById("humidity").innerText =
        data.main.humidity + "%";

        document.getElementById("wind").innerText =
        data.wind.speed + " km/h";

        document.getElementById("feelsLike").innerText =
        Math.round(data.main.feels_like) + "°C";

        document.getElementById("pressure").innerText =
        data.main.pressure + " hPa";

        document.getElementById("dateTime").innerText =
        formatDateTime(data.dt, data.timezone);

        document.getElementById("sunrise").innerText =
        formatTime(data.sys.sunrise, data.timezone);

        document.getElementById("sunset").innerText =
        formatTime(data.sys.sunset, data.timezone);

        getLocationDetails(
            data.coord.lat,
            data.coord.lon
        );

        getForecast(lat, lon);

        changeIcon(
            data.weather[0].main
        );
    } finally {
        toggleLoader(false);
    }
}

function toggleLoader(show){
    loader.classList.toggle("hidden", !show);
}

function initTheme(){
    const savedTheme = localStorage.getItem("weatherTheme");
    const systemPrefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    const theme = savedTheme || (systemPrefersLight ? "light" : "dark");
    setTheme(theme);
}

function toggleTheme(){
    const isLight = document.body.classList.contains("light-mode");
    setTheme(isLight ? "dark" : "light");
}

function setTheme(theme){
    document.body.classList.toggle("light-mode", theme === "light");
    document.body.classList.toggle("dark-mode", theme === "dark");
    if (themeToggle) {
        themeToggle.innerText = theme === "light" ? "Dark Mode" : "Light Mode";
    }
    localStorage.setItem("weatherTheme", theme);
}

function formatDateTime(timestamp, timezone){
    const date = new Date((timestamp + timezone) * 1000);
    return date.toLocaleString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
}

function formatTime(timestamp, timezone){
    const date = new Date((timestamp + timezone) * 1000);
    return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
}

async function getForecast(lat, lon){
    try {
        const url =
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${openWeatherKey}&units=metric`;

        const response =
        await fetch(url);

        const forecastData =
        await response.json();

        updateForecast(forecastData);
    }
    catch {
        forecastCards.innerHTML =
        '<div class="forecast-card empty">Forecast unavailable.</div>';
    }
}

async function getAirQuality(lat, lon){
    try {
        const url =
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${openWeatherKey}`;
        const response = await fetch(url);
        const data = await response.json();
        if (data.list && data.list[0]) {
            const air = data.list[0];
            airQuality.innerText = formatAqi(air.main.aqi);
            airDetails.innerText =
                `PM2.5 ${air.components.pm2_5} / PM10 ${air.components.pm10} / O3 ${air.components.o3}`;
        }
    }
    catch {
        airQuality.innerText = "Unavailable";
        airDetails.innerText = "Air pollution API not available.";
    }
}

function formatAqi(value){
    const labels = ["Good", "Fair", "Moderate", "Poor", "Very Poor"];
    return labels[value - 1] || "Unknown";
}

async function getUnsplashImage(city, weather){
    try {
        const query = encodeURIComponent(`${city} ${weather}`);
        const photoUrl = `https://source.unsplash.com/800x450/?${query}`;
        unsplashImage.src = photoUrl;
        unsplashImage.alt = `${city} ${weather} photo`;
    }
    catch {
        unsplashImage.src = "";
        unsplashImage.alt = "Image unavailable";
    }
}

async function getNews(city){
    if (!newsApiKey) {
        newsList.innerHTML =
            '<li>News API key not configured.</li>';
        return;
    }

    try {
        const url =
        `https://newsapi.org/v2/everything?q=${encodeURIComponent(city)}&pageSize=5&apiKey=${newsApiKey}`;
        const response = await fetch(url);
        const data = await response.json();
        if (!data.articles || data.articles.length === 0) {
            newsList.innerHTML = '<li>No news available.</li>';
            return;
        }

        newsList.innerHTML = data.articles.map((article) =>
            `<li><a href="${article.url}" target="_blank" rel="noreferrer">${article.title}</a></li>`
        ).join("");
    }
    catch {
        newsList.innerHTML = '<li>News fetch failed.</li>';
    }
}

async function getTimezone(lat, lon, offset){
    if (timezoneApiKey) {
        try {
            const url =
            `https://api.timezonedb.com/v2.1/get-time-zone?key=${timezoneApiKey}&format=json&by=position&lat=${lat}&lng=${lon}`;
            const response = await fetch(url);
            const data = await response.json();
            timezoneName.innerText = data.zoneName || `UTC${formatOffset(offset)}`;
            timezoneDetails.innerText = data.formatted ? `Local time: ${data.formatted}` : "Timezone data loaded.";
            return;
        }
        catch {
            // fallback below
        }
    }

    timezoneName.innerText = `UTC${formatOffset(offset)}`;
    timezoneDetails.innerText = `Local time based on offset.`;
}

function formatOffset(offset){
    const sign = offset >= 0 ? "+" : "-";
    const hours = Math.floor(Math.abs(offset) / 3600);
    const minutes = Math.abs(offset % 3600) / 60;
    return `${sign}${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

async function translateDescription(text, target = "es"){
    if (!translatedDescription) {
        return;
    }

    try {
        const response = await fetch(translateApiUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                q: text,
                source: "en",
                target,
                format: "text"
            })
        });
        const data = await response.json();
        translatedDescription.innerText = data.translatedText || "Translation unavailable.";
    }
    catch {
        translatedDescription.innerText = "Translation failed.";
    }
}

function updateForecast(data){
    if (!data.list || data.list.length === 0) {
        forecastCards.innerHTML =
        '<div class="forecast-card empty">Forecast unavailable.</div>';
        return;
    }

    const today = new Date().toISOString().split("T")[0];
    const daily = {};

    data.list.forEach((item) => {
        const date = item.dt_txt.split(" ")[0];
        if (date === today) {
            return;
        }

        if (!daily[date]) {
            daily[date] = item;
        }
        else {
            const candidateHour = parseInt(item.dt_txt.substr(11, 2), 10);
            const existingHour = parseInt(daily[date].dt_txt.substr(11, 2), 10);
            if (Math.abs(candidateHour - 12) < Math.abs(existingHour - 12)) {
                daily[date] = item;
            }
        }
    });

    const forecastItems = Object.keys(daily).slice(0, 5).map((date) => daily[date]);

    if (forecastItems.length === 0) {
        forecastCards.innerHTML =
        '<div class="forecast-card empty">Forecast unavailable.</div>';
        return;
    }

    forecastCards.innerHTML = forecastItems.map((item) => {
        const day = formatDay(item.dt, data.city.timezone);
        const iconUrl =
            `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`;
        return `
            <div class="forecast-card">
                <p class="forecast-day">${day}</p>
                <img src="${iconUrl}" alt="${item.weather[0].description}" />
                <p class="forecast-temp">${Math.round(item.main.temp)}°C</p>
                <p class="forecast-desc">${item.weather[0].main}</p>
            </div>
        `;
    }).join("");
}

function formatDay(timestamp, timezone){
    const date = new Date((timestamp + timezone) * 1000);
    return date.toLocaleDateString("en-US", {
        weekday: "short"
    });
}

async function getLocationDetails(lat, lon){

    const geoUrl =
    `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${openWeatherKey}`;

    const response =
    await fetch(geoUrl);

    const locationData =
    await response.json();

    const state = locationData[0].state || "State not found";
    const district = locationData[0].name || "District not found";

    document.getElementById("state").innerText =
    state;

    document.getElementById("district").innerText =
    district;
}

function changeIcon(weather){

    const icon =
    document.querySelector(".weather-icon");
    const normalized = weather.toLowerCase();

    if(normalized === "clouds"){

        icon.className =
        "fa-solid fa-cloud weather-icon";
    }

    else if(normalized === "clear"){

        icon.className =
        "fa-solid fa-sun weather-icon";
    }

    else if(normalized === "rain" || normalized === "drizzle"){

        icon.className =
        "fa-solid fa-cloud-rain weather-icon";
    }

    else if(normalized === "snow"){

        icon.className =
        "fa-solid fa-snowflake weather-icon";
    }

    else if(normalized === "thunderstorm"){

        icon.className =
        "fa-solid fa-bolt weather-icon";
    }

    else{

        icon.className =
        "fa-solid fa-cloud weather-icon";
    }

    updateBackground(normalized);
}

function updateBackground(weather){
    const body = document.body;
    body.classList.remove(
        "weather-clear",
        "weather-clouds",
        "weather-rain",
        "weather-snow",
        "weather-thunderstorm",
        "weather-mist",
        "weather-default"
    );

    if(weather === "clear"){
        body.classList.add("weather-clear");
    }
    else if(weather === "clouds"){
        body.classList.add("weather-clouds");
    }
    else if(weather === "rain" || weather === "drizzle"){
        body.classList.add("weather-rain");
    }
    else if(weather === "snow"){
        body.classList.add("weather-snow");
    }
    else if(weather === "thunderstorm"){
        body.classList.add("weather-thunderstorm");
    }
    else if(weather === "mist" || weather === "fog" || weather === "haze" || weather === "smoke"){
        body.classList.add("weather-mist");
    }
    else{
        body.classList.add("weather-default");
    }
}