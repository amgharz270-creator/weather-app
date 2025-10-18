// NOTE: place your OpenWeatherMap API key here
const API_KEY = '';

document.addEventListener('DOMContentLoaded', () => {
    const cityInput = document.querySelector('.city-input');
    const searchBtn = document.querySelector('.search-btn');
    const weatherSection = document.querySelector('.weather-info');
    const searchMessage = document.querySelector('.search-city');
    const notFoundSection = document.querySelector('.not-found');

    if (!cityInput || !searchBtn) {
        console.error('Les éléments .city-input ou .search-btn sont introuvables dans le DOM.');
        return;
    }

    const setLoading = (loading) => {
        searchBtn.disabled = !!loading;
        // you could also toggle a loader class here
    };

    const handleSearch = () => {
        const city = cityInput.value.trim();
        if (city.length === 0) return;
        updateWeatherInfo(city);
        cityInput.value = '';
        cityInput.blur();
    };

    // Événement pour le bouton de recherche
    searchBtn.addEventListener('click', handleSearch);

    // Événement pour la touche Entrée
    cityInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            handleSearch();
        }
    });

    async function getFetchData(endpoint, city) {
        const apiUrl = `https://api.openweathermap.org/data/2.5/${endpoint}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        try {
            const response = await fetch(apiUrl);
            if (!response.ok) {
                // Try to extract error body for debug
                const text = await response.text().catch(() => '');
                throw new Error(`API error ${response.status} ${response.statusText} ${text}`);
            }
            const data = await response.json();
            return data;
        } catch (err) {
            // Rethrow so caller can handle UI
            throw err;
        }
    }

    async function updateWeatherInfo(city) {
        setLoading(true);
        try {
            const weatherData = await getFetchData('weather', city);
            // OpenWeatherMap may return cod as string or number
            const code = weatherData && weatherData.cod;
            if (code === '404' || code === 404) {
                // city not found
                console.warn('Ville non trouvée :', city);
                if (notFoundSection) {
                    notFoundSection.style.display = '';
                }
                if (weatherSection) weatherSection.style.display = 'none';
                if (searchMessage) searchMessage.style.display = 'none';
                return;
            }

            console.log(weatherData);
            // Mettre à jour l'UI avec les données si présentes
            if (weatherSection) {
                // example fields: name, sys.country, main.temp, weather[0].main, weather[0].icon, main.humidity, wind.speed
                const nameEl = document.querySelector('.country-txt');
                const dateEl = document.querySelector('.current-date-txt');
                const tempEl = document.querySelector('.temp-txt');
                const conditionEl = document.querySelector('.condition-txt');
                const humidityEl = document.querySelector('.humidity-value-txt');
                const windEl = document.querySelector('.wind-value-txt');
                const summaryImg = document.querySelector('.weather-summary-img');

                if (nameEl && weatherData.name) nameEl.textContent = `${weatherData.name}${weatherData.sys && weatherData.sys.country ? ', ' + weatherData.sys.country : ''}`;
                if (dateEl) dateEl.textContent = new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
                if (tempEl && weatherData.main && typeof weatherData.main.temp !== 'undefined') tempEl.textContent = `${Math.round(weatherData.main.temp)} °C`;
                if (conditionEl && weatherData.weather && weatherData.weather[0]) conditionEl.textContent = weatherData.weather[0].main || '';
                if (humidityEl && weatherData.main && typeof weatherData.main.humidity !== 'undefined') humidityEl.textContent = `${weatherData.main.humidity}%`;
                if (windEl && weatherData.wind && typeof weatherData.wind.speed !== 'undefined') windEl.textContent = `${weatherData.wind.speed} m/s`;
                if (summaryImg && weatherData.weather && weatherData.weather[0] && weatherData.weather[0].icon) {
                    // use OpenWeather icons
                    summaryImg.src = `https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`;
                    summaryImg.alt = weatherData.weather[0].description || 'weather';
                }

                weatherSection.style.display = '';
                if (searchMessage) searchMessage.style.display = 'none';
                if (notFoundSection) notFoundSection.style.display = 'none';
            }
        } catch (err) {
            console.error('Erreur lors de la récupération de la météo :', err);
            // afficher la section not-found si disponible
            if (notFoundSection) {
                notFoundSection.style.display = '';
            }
            if (weatherSection) weatherSection.style.display = 'none';
            if (searchMessage) searchMessage.style.display = 'none';
        } finally {
            setLoading(false);
        }
    }
});
