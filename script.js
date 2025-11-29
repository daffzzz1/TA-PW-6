const API_KEY = "8b8a7a9091ef2a36b0175ccde4255669";
const searchInput = document.getElementById("searchInput");
const suggestions = document.getElementById("suggestions");
const currentData = document.getElementById("currentData");
const forecastData = document.getElementById("forecastData");
const loading = document.getElementById("loading");

let isCelsius = true;

// Fetch Current Weather
async function getWeather(city) {
    loading.classList.remove("hidden");

    const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=${isCelsius?"metric":"imperial"}`
    );
    const data = await res.json();

    loading.classList.add("hidden");

    if (data.cod !== 200) return currentData.innerHTML = "City not found.";

    const temp = data.main.temp;
    const humidity = data.main.humidity;
    const wind = data.wind.speed;
    const icon = data.weather[0].icon;
    const desc = data.weather[0].description;
    const time = new Date().toLocaleTimeString();

    currentData.innerHTML = `
        <h3>${data.name}</h3>
        <img src="https://openweathermap.org/img/w/${icon}.png">
        <p>${desc}</p>
        <p>Temperature: ${temp}°</p>
        <p>Humidity: ${humidity}%</p>
        <p>Wind: ${wind} ${isCelsius?"m/s":"mph"}</p>
        <p>Updated at: ${time}</p>
        <button onclick="saveFavorite('${data.name}')">Save Favorite</button>
    `;
}

// Fetch 5-Day Forecast
async function getForecast(city) {
    const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=${isCelsius?"metric":"imperial"}`
    );
    const data = await res.json();

    forecastData.innerHTML = "";

    const daily = data.list.filter(item => item.dt_txt.includes("12:00:00"));

    daily.forEach(d => {
        const date = new Date(d.dt * 1000).toLocaleDateString();
        const icon = d.weather[0].icon;

        forecastData.innerHTML += `
            <div class="forecast-card">
                <h4>${date}</h4>
                <img src="https://openweathermap.org/img/w/${icon}.png">
                <p>${d.weather[0].description}</p>
                <p>Min: ${d.main.temp_min}°</p>
                <p>Max: ${d.main.temp_max}°</p>
            </div>
        `;
    });
}

// Auto-refresh every 5 min
setInterval(() => {
    if (searchInput.value) {
        getWeather(searchInput.value);
        getForecast(searchInput.value);
    }
}, 300000);

// Search suggestions (simple version)
searchInput.addEventListener("input", async () => {
    suggestions.innerHTML = "";

    if (searchInput.value.length < 2) return;

    const res = await fetch(
        `https://api.openweathermap.org/data/2.5/find?q=${searchInput.value}&appid=${API_KEY}`
    );
    const data = await res.json();

    data.list.slice(0, 5).forEach(city => {
        const div = document.createElement("div");
        div.textContent = city.name;
        div.onclick = () => {
            searchInput.value = city.name;
            loadWeather(city.name);
            suggestions.innerHTML = "";
        };
        suggestions.appendChild(div);
    });
});

function loadWeather(city) {
    getWeather(city);
    getForecast(city);
}

// save favorites
function saveFavorite(city) {
    let favs = JSON.parse(localStorage.getItem("favorites")) || [];
    if (!favs.includes(city)) favs.push(city);
    localStorage.setItem("favorites", JSON.stringify(favs));
    loadFavorites();
}

function loadFavorites() {
    let favs = JSON.parse(localStorage.getItem("favorites")) || [];
    const favList = document.getElementById("favList");
    favList.innerHTML = "";

    favs.forEach(city => {
        const li = document.createElement("li");
        li.textContent = city;
        li.onclick = () => loadWeather(city);
        favList.appendChild(li);
    });
}

loadFavorites();

// theme toggle
document.getElementById("themeToggle").onclick = () => {
    document.body.classList.toggle("dark");
};

// c/f toggle
document.getElementById("unitToggle").onclick = () => {
    isCelsius = !isCelsius;
    if (searchInput.value) loadWeather(searchInput.value);
};

// manual refresh
document.getElementById("refreshBtn").onclick = () => {
    if (searchInput.value) loadWeather(searchInput.value);
};
