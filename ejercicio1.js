
const gallery = document.getElementById('gallery');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const btnCargar = document.getElementById('btnCargar');
const btnLimpiar = document.getElementById('btnLimpiar');


btnCargar.addEventListener('click', cargarFotos);
btnLimpiar.addEventListener('click', limpiarGaleria);


async function cargarFotos() {
    try {
        loading.style.display = 'block';
        error.style.display = 'none';
        
        console.log('🔄 Cargando fotos...');
        
        const response = await fetch('https://picsum.photos/v2/list?limit=12');
        const fotos = await response.json();
        
        console.log(`✅ ${fotos.length} fotos cargadas`);

        mostrarFotos(fotos);
        
    } catch (err) {
        console.error('❌ Error:', err);
        error.style.display = 'block';
        error.innerHTML = `<p>Error: ${err.message}</p>`;
    } finally {

        loading.style.display = 'none';
    }
}


function mostrarFotos(fotos) {
    gallery.innerHTML = '';
    fotos.forEach(foto => {
        const card = crearTarjeta(foto);
        gallery.appendChild(card);
    });
}

function crearTarjeta(foto) {
    const card = document.createElement('div');
    card.className = 'photo-card';

    const imagenUrl = `https://picsum.photos/id/${foto.id}/300/200`;
    
    card.innerHTML = `
        <img src="${imagenUrl}" alt="Foto por ${foto.author}" loading="lazy">
        <div class="photo-info">
            <div class="photo-title">Fotografía Artística</div>
            <div class="photo-author">📸 Por: ${foto.author}</div>
            <div class="photo-meta">
                <span class="photo-dimensions">${foto.width}×${foto.height}</span>
                <span class="photo-id">ID: ${foto.id}</span>
            </div>
        </div>
    `;
    
    return card;
}


// Función para limpiar galería
function limpiarGaleria() {
    gallery.innerHTML = '';
    console.log('Galería limpiada');
}

// Cargar fotos automáticamente al abrir la página
document.addEventListener('DOMContentLoaded', () => {
    console.log('📱 Página cargada');
    cargarFotos();
});