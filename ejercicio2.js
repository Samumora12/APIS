//API key de OpenWeatherMap 
const API_KEY = 'ff6956ec894f07b4006feb529997c366';

// URL base de la API de OpenWeatherMap para clima actual
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

// Referencias a elementos del DOM
const weatherForm = document.getElementById('weatherForm');
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const weatherResult = document.getElementById('weatherResult');
const recentList = document.getElementById('recentList');

// Array para almacenar búsquedas recientes
let recentSearches = JSON.parse(localStorage.getItem('recentWeatherSearches')) || [];


// EVENT LISTENERS 

// Cuando se envía el formulario
weatherForm.addEventListener('submit', handleFormSubmit);

// Cargar búsquedas recientes al abrir la página
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌤️ Buscador de Clima cargado');
    renderRecentSearches();
});


// FUNCIÓN PRINCIPAL - MANEJAR ENVÍO DEL FORMULARIO


async function handleFormSubmit(event) {
    // Prevenir que la página se recargue al enviar el formulario
    event.preventDefault();
    
    // Obtener el nombre de la ciudad del input
    const cityName = cityInput.value.trim();
    
    // Verificar que se haya ingresado una ciudad
    if (!cityName) {
        showError('Por favor, ingresa el nombre de una ciudad');
        return;
    }
    
        // Buscar el clima de la ciudad
    await searchWeather(cityName);
}


// FUNCIÓN PARA BUSCAR EL CLIMA


async function searchWeather(cityName) {
    try {
        // Mostrar loading y ocultar resultados anteriores
        showLoading(true);
        hideError();
        hideWeatherResult();
        
        console.log(`🔍 Buscando clima para: ${cityName}`);
        
        // Construir la URL de la API con parámetros
        const url = `${API_URL}?q=${cityName}&appid=${API_KEY}&units=metric&lang=es`;
        
        // Hacer petición a la API
        const response = await fetch(url);
        
        // Verificar si la respuesta es exitosa
        if (!response.ok) {
            // Si no es exitosa, manejar diferentes tipos de error
            if (response.status === 404) {
                throw new Error('Ciudad no encontrada. Verifica el nombre e intenta nuevamente.');
            } else if (response.status === 401) {
                throw new Error('Error de autenticación. API key inválida.');
            } else {
                throw new Error(`Error del servidor: ${response.status}`);
            }
        }
        
        // Convertir respuesta a JSON
        const weatherData = await response.json();
        
        console.log('✅ Datos del clima obtenidos:', weatherData);
        
        // Mostrar los datos del clima
        displayWeatherData(weatherData);
        
        // Agregar a búsquedas recientes
        addToRecentSearches(cityName);
        
    } catch (err) {
        console.error('❌ Error al buscar clima:', err);
        showError(err.message);
    } finally {
        // Ocultar loading sin importar si hubo éxito o error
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
    
    console.log('🎯 Datos del clima mostrados correctamente');
}


// FUNCIONES PARA MANEJAR BÚSQUEDAS RECIENTES


function addToRecentSearches(cityName) {
    // Convertir a formato título (primera letra mayúscula)
    const formattedCity = cityName.charAt(0).toUpperCase() + cityName.slice(1).toLowerCase();
    
    // Si la ciudad ya existe, removerla para evitar duplicados
    recentSearches = recentSearches.filter(city => city.toLowerCase() !== formattedCity.toLowerCase());
    
    // Agregar al inicio del array
    recentSearches.unshift(formattedCity);
    
    // Mantener solo las últimas 5 búsquedas
    if (recentSearches.length > 5) {
        recentSearches = recentSearches.slice(0, 5);
    }
    
    // Guardar en localStorage
    localStorage.setItem('recentWeatherSearches', JSON.stringify(recentSearches));
    
    // Actualizar la visualización
    renderRecentSearches();
}

function renderRecentSearches() {
    // Si no hay búsquedas recientes, mostrar mensaje
    if (recentSearches.length === 0) {
        recentList.innerHTML = '<p class="no-recent">No hay búsquedas recientes</p>';
        return;
    }
    
    // Crear elementos para cada búsqueda reciente
    recentList.innerHTML = recentSearches
        .map(city => `<span class="recent-item" onclick="searchFromRecent('${city}')">${city}</span>`)
        .join('');
}

// Función global para buscar desde elementos recientes
window.searchFromRecent = function(cityName) {
    cityInput.value = cityName;
    searchWeather(cityName);
};


// FUNCIONES DE UTILIDAD PARA MOSTRAR/OCULTAR ELEMENTOS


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


// FUNCIONES ADICIONALES 


// Buscar al presionar Enter en el input
cityInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        handleFormSubmit(e);
    }
});

// Limpiar input al hacer clic
cityInput.addEventListener('focus', () => {
    hideError();
});