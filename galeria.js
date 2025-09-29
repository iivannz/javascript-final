// Variables globales
let menuData = {};
let galeriaData = {};

// Elementos del DOM
const galeriaContainer = document.getElementById('galeriaContainer');
const loadingSpinner = document.getElementById('loadingSpinner');

// Inicialización cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    try {
        initializeGaleria();
    } catch (error) {
        showErrorMessage('Error al inicializar la galería. Por favor, recarga la página.');
    }
});

// Función principal de inicialización
async function initializeGaleria() {
    try {
        // Mostrar spinner de carga
        showLoadingSpinner();
        
        // Cargar datos en paralelo
        await Promise.all([
            loadMenuData(),
            loadGaleriaData()
        ]);
        
        // Generar galería dinámicamente
        generateGaleria();
        
        // Ocultar spinner
        hideLoadingSpinner();
        
    } catch (error) {
        hideLoadingSpinner();
        showErrorMessage('Error al cargar los datos de la galería. Por favor, intenta nuevamente.');
    }
}

// Cargar datos del menú desde JSON
async function loadMenuData() {
    try {
        const response = await fetch('data/menu.json');
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        menuData = await response.json();
        
    } catch (error) {
        throw new Error('No se pudieron cargar los datos del menú');
    }
}

// Cargar datos de la galería desde JSON
async function loadGaleriaData() {
    try {
        const response = await fetch('data/galeria.json');
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        galeriaData = await response.json();
        
    } catch (error) {
        throw new Error('No se pudieron cargar los datos de la galería');
    }
}

// Generar la galería dinámicamente
function generateGaleria() {
    if (!galeriaContainer) {
        throw new Error('Contenedor de galería no encontrado');
    }
    
    galeriaContainer.innerHTML = '';
    
    galeriaData.imagenes.forEach(imagen => {
        const galeriaItem = createGaleriaItem(imagen);
        galeriaContainer.appendChild(galeriaItem);
    });
}

// Crear un elemento de galería individual
function createGaleriaItem(imagen) {
    const colDiv = document.createElement('div');
    // La imagen del ambiente ocupa más espacio
    colDiv.className = imagen.seccion === null ? 'col-12' : 'col-12 col-sm-6 col-md-4';
    
    const galeriaItemDiv = document.createElement('div');
    galeriaItemDiv.className = 'galeria-item text-center';
    if (imagen.seccion !== null) {
        galeriaItemDiv.setAttribute('data-seccion', imagen.seccion);
    }
    
    // Crear imagen
    const img = document.createElement('img');
    img.src = imagen.src;
    img.alt = imagen.alt;
    img.className = 'img-fluid rounded shadow-sm galeria-imagen';
    img.loading = 'lazy';
    
    // Crear caption
    const caption = document.createElement('figcaption');
    caption.className = 'mt-2 galeria-caption';
    caption.textContent = imagen.titulo;
    
    // Crear contenedor para la lista desplegable
    const listaContainer = document.createElement('div');
    listaContainer.className = 'lista-platos-container';
    listaContainer.style.display = 'none';
    
    // Agregar elementos al contenedor
    galeriaItemDiv.appendChild(img);
    galeriaItemDiv.appendChild(caption);
    galeriaItemDiv.appendChild(listaContainer);
    
    // Event listeners para interactividad solo si tiene sección
    if (imagen.seccion !== null) {
        setupGaleriaItemEvents(galeriaItemDiv, imagen, listaContainer);
    } else {
        // Para la imagen del ambiente, solo agregar cursor pointer
        galeriaItemDiv.style.cursor = 'default';
    }
    
    colDiv.appendChild(galeriaItemDiv);
    return colDiv;
}

// Configurar eventos para cada elemento de galería
function setupGaleriaItemEvents(galeriaItem, imagen, listaContainer) {
    let hoverTimeout;
    
    // Evento de mouseenter para mostrar lista completa
    galeriaItem.addEventListener('mouseenter', function() {
        // Cancelar timeout si existe
        if (hoverTimeout) {
            clearTimeout(hoverTimeout);
        }
        
        // Mostrar lista de platos después de un pequeño delay
        hoverTimeout = setTimeout(() => {
            showPlatosList(imagen.seccion, listaContainer);
        }, 200);
    });
    
    // Evento de mouseleave para ocultar lista
    galeriaItem.addEventListener('mouseleave', function() {
        // Cancelar timeout si existe
        if (hoverTimeout) {
            clearTimeout(hoverTimeout);
        }
        
        // Ocultar lista inmediatamente
        hidePlatosList(listaContainer);
    });
    
    // Evento de click para mostrar detalles del plato (mantener funcionalidad)
    galeriaItem.addEventListener('click', function(e) {
        // Solo si se hace click en un plato específico
        if (e.target.classList.contains('plato-item')) {
            e.stopPropagation();
            return;
        }
        
        // Si se hace click en la imagen, mostrar la lista si no está visible
        if (!listaContainer.classList.contains('show')) {
            showPlatosList(imagen.seccion, listaContainer);
        }
    });
}

// Mostrar lista de platos
function showPlatosList(seccion, container) {
    try {
        const platos = menuData[seccion];
        
        if (!platos || platos.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay platos disponibles en esta sección.</p>';
            container.style.display = 'block';
            return;
        }
        
        // Crear título de la sección
        const titulo = document.createElement('h5');
        titulo.className = 'lista-titulo';
        titulo.textContent = getSeccionTitle(seccion);
        
        // Crear lista de platos
        const platosList = document.createElement('ul');
        platosList.className = 'lista-platos';
        
        platos.forEach(plato => {
            const platoItem = createPlatoItem(plato);
            platosList.appendChild(platoItem);
        });
        
        // Crear botón para ir a la carta
        const verCartaBtn = document.createElement('button');
        verCartaBtn.className = 'btn btn-outline-primary btn-sm mt-2';
        verCartaBtn.innerHTML = '<i class="bi bi-journal-text me-1"></i>Ver Carta Completa';
        verCartaBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            window.location.href = 'carta.html';
        });
        
        // Limpiar y poblar contenedor
        container.innerHTML = '';
        container.appendChild(titulo);
        container.appendChild(platosList);
        container.appendChild(verCartaBtn);
        container.style.display = 'block';
        
        // Animación de entrada
        setTimeout(() => {
            container.classList.add('show');
        }, 10);
        
    } catch (error) {
        container.innerHTML = '<p class="text-danger">Error al cargar los platos.</p>';
        container.style.display = 'block';
    }
}

// Mostrar preview de platos (hover)
function showPlatosPreview(seccion, container) {
    try {
        const platos = menuData[seccion];
        
        if (!platos || platos.length === 0) {
            return;
        }
        
        const preview = document.createElement('div');
        preview.className = 'platos-preview';
        preview.innerHTML = `
            <small class="text-muted">
                <i class="bi bi-eye me-1"></i>
                ${platos.length} plato${platos.length !== 1 ? 's' : ''} disponible${platos.length !== 1 ? 's' : ''}
            </small>
        `;
        
        container.innerHTML = '';
        container.appendChild(preview);
        container.style.display = 'block';
        
    } catch (error) {
        // Silenciar errores en preview
    }
}

// Ocultar lista de platos
function hidePlatosList(container) {
    container.classList.remove('show');
    setTimeout(() => {
        container.style.display = 'none';
    }, 400);
}

// Crear elemento individual de plato
function createPlatoItem(plato) {
    const li = document.createElement('li');
    li.className = 'plato-item';
    
    li.innerHTML = `
        <div class="plato-info">
            <span class="plato-nombre">${plato.nombre}</span>
            <span class="plato-precio">$${plato.precio.toLocaleString()}</span>
        </div>
        <small class="plato-descripcion">${plato.descripcion}</small>
    `;
    
    // Evento para mostrar detalles del plato
    li.addEventListener('click', function(e) {
        e.stopPropagation();
        showPlatoDetails(plato);
    });
    
    return li;
}

// Mostrar detalles del plato
function showPlatoDetails(plato) {
    Swal.fire({
        title: plato.nombre,
        html: `
            <div class="text-start">
                <p><strong>Descripción:</strong> ${plato.descripcion}</p>
                <p><strong>Precio:</strong> $${plato.precio.toLocaleString()}</p>
            </div>
        `,
        imageUrl: plato.imagen,
        imageWidth: 200,
        imageHeight: 150,
        imageAlt: plato.nombre,
        showCancelButton: true,
        confirmButtonText: 'Ver en Carta',
        cancelButtonText: 'Cerrar',
        confirmButtonColor: '#B22222'
    }).then((result) => {
        if (result.isConfirmed) {
            window.location.href = 'carta.html';
        }
    });
}

// Obtener título de la sección
function getSeccionTitle(seccion) {
    const titulos = {
        'entradas': 'Entradas',
        'platos_principales': 'Platos Principales',
        'postres': 'Postres',
        'bebidas': 'Bebidas'
    };
    return titulos[seccion] || seccion;
}

// Mostrar spinner de carga
function showLoadingSpinner() {
    if (loadingSpinner) {
        loadingSpinner.style.display = 'block';
    }
}

// Ocultar spinner de carga
function hideLoadingSpinner() {
    if (loadingSpinner) {
        loadingSpinner.style.display = 'none';
    }
}

// Mostrar mensaje de error
function showErrorMessage(message) {
    Swal.fire({
        icon: 'error',
        title: 'Error',
        text: message,
        confirmButtonColor: '#B22222'
    });
}
