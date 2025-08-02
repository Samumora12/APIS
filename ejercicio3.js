
// CONFIGURACIÓN Y VARIABLES GLOBALES
// Este archivo maneja la lógica de búsqueda de Pokémon utilizando la PokeAPI, mostrando resultados y errores de manera adecuada.

// URL base de la PokeAPI (CORREGIDA)
const POKEMON_API = 'https://pokeapi.co/api/v2/pokemon';

// Referencias a elementos del DOM
const pokemonForm = document.getElementById('pokemonForm');
const pokemonInput = document.getElementById('pokemonInput');
const searchBtn = document.getElementById('searchBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const pokemonResult = document.getElementById('pokemonResult');
const recentList = document.getElementById('recentList');

// Array para almacenar búsquedas recientes
let recentSearches = JSON.parse(localStorage.getItem('recentPokemonSearches')) || [];


// EVENT LISTENERS
// Cuando se hace clic en el botón de búsqueda 


// Cuando se envía el formulario
pokemonForm.addEventListener('submit', handleFormSubmit);

// Cargar búsquedas recientes al abrir la página
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎮 Pokédx cargada - PokeAPI');
    renderRecentSearches();
    testAPIConnection();
});


// FUNCIÓN PRINCIPAL - MANEJAR ENVÍO DEL FORMULARIO


async function handleFormSubmit(event) {
    event.preventDefault();
    
    const pokemonName = pokemonInput.value.trim().toLowerCase();
    
    if (!pokemonName) {
        showError('Por favor, ingresa el nombre o número de un Pokémon');
        return;
    }
    
    // Llamar a la función principal de búsqueda
    await searchPokemon(pokemonName);
}


// FUNCIÓN PRINCIPAL PARA BUSCAR POKÉMON - CORREGIDA
// Esta función maneja la búsqueda de Pokémon, mostrando errores y resultados de manera adecuada.

async function searchPokemon(pokemonName) {
    try {
        showLoading(true);
        hideError();
        hidePokemonResult();
        
        console.log(`🔍 Buscando Pokémon: ${pokemonName}`);
        
        // Limpiar el nombre del Pokémon
        const cleanPokemonName = pokemonName.toLowerCase().replace(/\s+/g, '-');
        
        // Construir URL correcta
        const url = `${POKEMON_API}/${cleanPokemonName}`;
        console.log(`📡 URL de petición: ${url}`);
        
        // Hacer petición a la API
        const response = await fetch(url);
        
        console.log(`📊 Estado de respuesta: ${response.status}`);
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error(`Pokémon "${pokemonName}" no encontrado. Verifica el nombre o número.`);
            } else {
                throw new Error(`Error del servidor: ${response.status}`);
            }
        }
        
        const pokemonData = await response.json();
        
        if (!pokemonData || !pokemonData.name) {
            throw new Error('Datos del Pokémon incompletos');
        }
        
        console.log('✅ Pokémon encontrado:', pokemonData);
        
        // Mostrar los datos
        displayPokemonData(pokemonData);
        
        // Agregar a búsquedas recientes
        addToRecentSearches(pokemonData.name);
        
    } catch (err) {
        console.error('❌ Error al buscar Pokémon:', err);
        showError(err.message);
    } finally {
        showLoading(false);
    }
}


// FUNCIÓN PARA MOSTRAR DATOS DEL POKÉMON
// Esta función muestra los datos del Pokémon en la interfaz de usuario, incluyendo imagen, tipos, habilidades, estadísticas y movimientos.

function displayPokemonData(pokemon) {
    try {
        console.log('🎯 Mostrando datos del Pokémon:', pokemon.name);
        
        // Información básica
        document.getElementById('pokemonName').textContent = pokemon.name;
        document.getElementById('pokemonId').textContent = `#${pokemon.id.toString().padStart(3, '0')}`;
        
        // Imagen del Pokémon con fallbacks
        const imgElement = document.getElementById('pokemonImage');
        
        // Intentar diferentes fuentes de imagen
        if (pokemon.sprites?.other?.['official-artwork']?.front_default) {
            imgElement.src = pokemon.sprites.other['official-artwork'].front_default;
        } else if (pokemon.sprites?.front_default) {
            imgElement.src = pokemon.sprites.front_default;
        } else {
            imgElement.src = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`;
        }
        
        // Fallback para cuando la imagen no carga
        imgElement.onerror = function() {
            console.log('⚠️ Imagen no disponible, usando fallback');
            this.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect width="200" height="200" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" font-size="16" text-anchor="middle" dy=".3em" fill="%23666"%3EPokémon%3C/text%3E%3C/svg%3E';
        };
        
        // Altura y peso
        document.getElementById('pokemonHeight').textContent = `${(pokemon.height / 10).toFixed(1)} m`;
        document.getElementById('pokemonWeight').textContent = `${(pokemon.weight / 10).toFixed(1)} kg`;
        
        // Mostrar tipos, habilidades, estadísticas y movimientos
        if (pokemon.types) displayPokemonTypes(pokemon.types);
        if (pokemon.abilities) displayPokemonAbilities(pokemon.abilities);
        if (pokemon.stats) displayPokemonStats(pokemon.stats);
        if (pokemon.moves) displayPokemonMoves(pokemon.moves.slice(0, 20));
        
        // Mostrar el resultado
        showPokemonResult();
        
        console.log('✅ Datos del Pokémon mostrados correctamente');
        
    } catch (error) {
        console.error('❌ Error al mostrar datos:', error);
        showError('Error al mostrar la información del Pokémon');
    }
}


// FUNCIONES AUXILIARES
// Estas funciones manejan la visualización de tipos, habilidades, estadísticas y movimientos del Pokémon.

function displayPokemonTypes(types) {
    const typesContainer = document.getElementById('pokemonTypes');
    typesContainer.innerHTML = '';
    
    types.forEach(typeInfo => {
        const typeBadge = document.createElement('span');
        typeBadge.className = `type-badge type-${typeInfo.type.name}`;
        typeBadge.textContent = typeInfo.type.name;
        typesContainer.appendChild(typeBadge);
    });
}

function displayPokemonAbilities(abilities) {
    const abilitiesContainer = document.getElementById('pokemonAbilities');
    abilitiesContainer.innerHTML = '';
    
    abilities.forEach(abilityInfo => {
        const abilityBadge = document.createElement('span');
        abilityBadge.className = 'ability-badge';
        abilityBadge.textContent = abilityInfo.ability.name.replace('-', ' ');
        
        if (abilityInfo.is_hidden) {
            abilityBadge.textContent += ' (Oculta)';
            abilityBadge.style.background = 'linear-gradient(135deg, #9b59b6, #8e44ad)';
        }
        
        abilitiesContainer.appendChild(abilityBadge);
    });
}

function displayPokemonStats(stats) {
    const statsContainer = document.getElementById('pokemonStats');
    statsContainer.innerHTML = '';
    
    const statNames = {
        'hp': 'HP',
        'attack': 'Ataque',
        'defense': 'Defensa',
        'special-attack': 'At. Especial',
        'special-defense': 'Def. Especial',
        'speed': 'Velocidad'
    };
    
    stats.forEach(statInfo => {
        const statItem = document.createElement('div');
        statItem.className = 'stat-item';
        
        const percentage = Math.min((statInfo.base_stat / 255) * 100, 100);
        
        statItem.innerHTML = `
            <span class="stat-name">${statNames[statInfo.stat.name] || statInfo.stat.name}</span>
            <div class="stat-bar">
                <div class="stat-fill" style="width: ${percentage}%"></div>
            </div>
            <span class="stat-value">${statInfo.base_stat}</span>
        `;
        
        statsContainer.appendChild(statItem);
    });
}

function displayPokemonMoves(moves) {
    const movesContainer = document.getElementById('pokemonMoves');
    movesContainer.innerHTML = '';
    
    moves.forEach(moveInfo => {
        const moveItem = document.createElement('div');
        moveItem.className = 'move-item';
        moveItem.textContent = moveInfo.move.name.replace('-', ' ');
        movesContainer.appendChild(moveItem);
    });
}


// BÚSQUEDAS RECIENTES
// Esta sección maneja las búsquedas recientes, permitiendo al usuario acceder rápidamente a Pokémon que ha buscado anteriormente.

function addToRecentSearches(pokemonName) {
    const formattedName = pokemonName.charAt(0).toUpperCase() + pokemonName.slice(1);
    
    recentSearches = recentSearches.filter(name => 
        name.toLowerCase() !== formattedName.toLowerCase()
    );
    
    recentSearches.unshift(formattedName);
    
    if (recentSearches.length > 5) {
        recentSearches = recentSearches.slice(0, 5);
    }
    
    localStorage.setItem('recentPokemonSearches', JSON.stringify(recentSearches));
    renderRecentSearches();
}

function renderRecentSearches() {
    if (recentSearches.length === 0) {
        recentList.innerHTML = '<p class="no-recent">No hay búsquedas recientes</p>';
        return;
    }
    
    recentList.innerHTML = recentSearches
        .map(name => `<span class="recent-item" onclick="searchFromRecent('${name}')">${name}</span>`)
        .join('');
}


// FUNCIONES GLOBALES - CORREGIDAS


// CORREGIDO: Eliminar recursión infinita
window.searchFromRecent = function(pokemonName) {
    console.log(`🔄 Búsqueda desde recientes: ${pokemonName}`);
    pokemonInput.value = pokemonName;
    searchPokemon(pokemonName.toLowerCase());
};

// CORREGIDO: Función para las sugerencias sin recursión
window.searchPokemonSuggestion = function(pokemonName) {
    console.log(`💡 Búsqueda desde sugerencia: ${pokemonName}`);
    pokemonInput.value = pokemonName;
    searchPokemon(pokemonName.toLowerCase());
};


// FUNCIONES DE UTILIDAD
// Estas funciones manejan la visualización de mensajes de carga, errores y resultados del Pokémon.

function showLoading(show) {
    if (show) {
        loading.style.display = 'block';
        searchBtn.querySelector('.btn-text').style.display = 'none';
        searchBtn.querySelector('.btn-loading').style.display = 'inline';
        searchBtn.disabled = true;
    } else {
        loading.style.display = 'none';
        searchBtn.querySelector('.btn-text').style.display = 'inline';
        searchBtn.querySelector('.btn-loading').style.display = 'none';
        searchBtn.disabled = false;
    }
}

function showError(message) {
    document.getElementById('errorMessage').textContent = message;
    error.style.display = 'block';
    console.error('❌ Error mostrado:', message);
}

function hideError() {
    error.style.display = 'none';
}

function showPokemonResult() {
    pokemonResult.style.display = 'block';
}

function hidePokemonResult() {
    pokemonResult.style.display = 'none';
}


// FUNCIÓN DE PRUEBA
// Esta función prueba la conectividad con la PokeAPI y muestra un mensaje en la consola.

async function testAPIConnection() {
    try {
        console.log('🔧 Probando conectividad con PokeAPI...');
        const response = await fetch('https://pokeapi.co/api/v2/pokemon/1');
        if (response.ok) {
            console.log('✅ Conectividad con PokeAPI: OK');
            return true;
        } else {
            console.log('❌ Conectividad con PokeAPI: FALLO');
            return false;
        }
    } catch (error) {
        console.log('❌ Error de conectividad:', error);
        return false;
    }
}


// EVENT LISTENERS ADICIONALES
// Estos manejan eventos adicionales como el enfoque en el campo de entrada y la tecla Enter.

pokemonInput.addEventListener('focus', () => {
    hideError();
});

pokemonInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        handleFormSubmit(e);
    }
});
