
const API_KEY = 'ff6956ec894f07b4006feb529997c366';
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

const weatherForm = document.getElementById('weatherForm');
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const weatherResult = document.getElementById('weatherResult');
const recentList = document.getElementById('recentList');

let recentSearches = JSON.parse(localStorage.getItem('recentWeatherSearches')) || [];

weatherForm.addEventListener('submit', handleFormSubmit);


document.addEventListener('DOMContentLoaded', () => {
    console.log('🌤️ Buscador de Clima cargado');
    renderRecentSearches();
});


async function handleFormSubmit(event) {
    event.preventDefault();
    const cityName = cityInput.value.trim();
    if (!cityName) {
        showError('Por favor, ingresa el nombre de una ciudad');
        return;
    }

    await searchWeather(cityName);
}


async function searchWeather(cityName) {
    try {

        showLoading(true);
        hideError();
        hideWeatherResult();
        
        console.log(`🔍 Buscando clima para: ${cityName}`);
        const url = `${API_URL}?q=${cityName}&appid=${API_KEY}&units=metric&lang=es`;
        const response = await fetch(url);
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('Ciudad no encontrada. Verifica el nombre e intenta nuevamente.');
            } else if (response.status === 401) {
                throw new Error('Error de autenticación. API key inválida.');
            } else {
                throw new Error(`Error del servidor: ${response.status}`);
            }
        }
        
        const weatherData = await response.json();
        
        console.log('✅ Datos del clima obtenidos:', weatherData);
        
        displayWeatherData(weatherData);
        
        addToRecentSearches(cityName);
        
    } catch (err) {
        console.error('❌ Error al buscar clima:', err);
        showError(err.message);
    } finally {
        showLoading(false);
    }
}


// FUNCIÓN PARA MOSTRAR DATOS DEL CLIMA


function displayWeatherData(data) {
    // Extraer información de la respuesta de la API
    const {
        name: cityName,           // Nombre de la ciudad
        sys: { country },         // País
        coord: { lat, lon },      // Coordenadas
        main: {
            temp,                 // Temperatura actual
            feels_like,           // Sensación térmica
            humidity,             // Humedad
            pressure              // Presión atmosférica
        },
        weather: [weatherInfo],   // Información del clima (primer elemento del array)
        wind: { speed },          // Velocidad del viento
        visibility               // Visibilidad
    } = data;
    
    // Actualizar elementos del DOM con los datos
    document.getElementById('cityName').textContent = `${cityName}, ${country}`;
    document.getElementById('temperature').textContent = `${Math.round(temp)}°C`;
    document.getElementById('weatherDescription').textContent = weatherInfo.description;
    document.getElementById('feelsLike').textContent = `Sensación térmica: ${Math.round(feels_like)}°C`;
    
    // Mostrar ícono del clima
    const iconUrl = `https://openweathermap.org/img/wn/${weatherInfo.icon}@2x.png`;
    document.getElementById('weatherIcon').src = iconUrl;
    
    // Mostrar detalles adicionales
    document.getElementById('humidity').textContent = `${humidity}%`;
    document.getElementById('windSpeed').textContent = `${(speed * 3.6).toFixed(1)} km/h`; // Convertir m/s a km/h
    document.getElementById('pressure').textContent = `${pressure} hPa`;
    document.getElementById('visibility').textContent = `${(visibility / 1000).toFixed(1)} km`; // Convertir metros a km
    
    // Mostrar información adicional
    document.getElementById('country').textContent = `📍 ${country}`;
    document.getElementById('coordinates').textContent = `🗺️ ${lat.toFixed(2)}, ${lon.toFixed(2)}`;
    
    // Mostrar el resultado
    showWeatherResult();
    
    console.log('Datos del clima mostrados correctamente');
}



function addToRecentSearches(cityName) {

    const formattedCity = cityName.charAt(0).toUpperCase() + cityName.slice(1).toLowerCase();
    

    recentSearches = recentSearches.filter(city => city.toLowerCase() !== formattedCity.toLowerCase());
    

    recentSearches.unshift(formattedCity);
    

    if (recentSearches.length > 5) {
        recentSearches = recentSearches.slice(0, 5);
    }
    

    localStorage.setItem('recentWeatherSearches', JSON.stringify(recentSearches));
    

    renderRecentSearches();
}

function renderRecentSearches() {

    if (recentSearches.length === 0) {
        recentList.innerHTML = '<p class="no-recent">No hay búsquedas recientes</p>';
        return;
    }
    

    recentList.innerHTML = recentSearches
        .map(city => `<span class="recent-item" onclick="searchFromRecent('${city}')">${city}</span>`)
        .join('');
}


window.searchFromRecent = function(cityName) {
    cityInput.value = cityName;
    searchWeather(cityName);
};




function showLoading(show) {
    if (show) {
        loading.style.display = 'block';
        // Cambiar texto del botón
        searchBtn.querySelector('.btn-text').style.display = 'none';
        searchBtn.querySelector('.btn-loading').style.display = 'inline';
        searchBtn.disabled = true;
    } else {
        loading.style.display = 'none';
        // Restaurar texto del botón
        searchBtn.querySelector('.btn-text').style.display = 'inline';
        searchBtn.querySelector('.btn-loading').style.display = 'none';
        searchBtn.disabled = false;
    }
}

function showError(message) {
    document.getElementById('errorMessage').textContent = message;
    error.style.display = 'block';
}

function hideError() {
    error.style.display = 'none';
}

function showWeatherResult() {
    weatherResult.style.display = 'block';
}

function hideWeatherResult() {
    weatherResult.style.display = 'none';
}

cityInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        handleFormSubmit(e);
    }
});


cityInput.addEventListener('focus', () => {
    hideError();
});