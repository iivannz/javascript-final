
let menuData = {};
let galeriaData = {};


const galeriaContainer = document.getElementById('galeriaContainer');
const loadingSpinner = document.getElementById('loadingSpinner');


document.addEventListener('DOMContentLoaded', function() {
    try {
        initializeGaleria();
    } catch (error) {
        showErrorMessage('Error al inicializar la galería. Por favor, recarga la página.');
    }
});


async function initializeGaleria() {
    try {

        showLoadingSpinner();
        

        await Promise.all([
            loadMenuData(),
            loadGaleriaData()
        ]);
        

        generateGaleria();
        

        hideLoadingSpinner();
        
    } catch (error) {
        hideLoadingSpinner();
        showErrorMessage('Error al cargar los datos de la galería. Por favor, intenta nuevamente.');
    }
}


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


function createGaleriaItem(imagen) {
    const colDiv = document.createElement('div');

    colDiv.className = imagen.seccion === null ? 'col-12' : 'col-12 col-sm-6 col-md-4';
    
    const galeriaItemDiv = document.createElement('div');
    galeriaItemDiv.className = 'galeria-item text-center';
    if (imagen.seccion !== null) {
        galeriaItemDiv.setAttribute('data-seccion', imagen.seccion);
    }
    

    const img = document.createElement('img');
    img.src = imagen.src;
    img.alt = imagen.alt;
    img.className = 'img-fluid rounded shadow-sm galeria-imagen';
    img.loading = 'lazy';
    

    const caption = document.createElement('figcaption');
    caption.className = 'mt-2 galeria-caption';
    caption.textContent = imagen.titulo;
    

    const listaContainer = document.createElement('div');
    listaContainer.className = 'lista-platos-container';
    listaContainer.style.display = 'none';
    

    galeriaItemDiv.appendChild(img);
    galeriaItemDiv.appendChild(caption);
    galeriaItemDiv.appendChild(listaContainer);
    

    if (imagen.seccion !== null) {
        setupGaleriaItemEvents(galeriaItemDiv, imagen, listaContainer);
    } else {

        galeriaItemDiv.style.cursor = 'default';
    }
    
    colDiv.appendChild(galeriaItemDiv);
    return colDiv;
}


function setupGaleriaItemEvents(galeriaItem, imagen, listaContainer) {
    let hoverTimeout;
    

    galeriaItem.addEventListener('mouseenter', function() {

        if (hoverTimeout) {
            clearTimeout(hoverTimeout);
        }
        

        hoverTimeout = setTimeout(() => {
            showPlatosList(imagen.seccion, listaContainer);
        }, 200);
    });
    

    galeriaItem.addEventListener('mouseleave', function() {

        if (hoverTimeout) {
            clearTimeout(hoverTimeout);
        }
        
        hidePlatosList(listaContainer);
    });
    

    galeriaItem.addEventListener('click', function(e) {
        if (e.target.classList.contains('plato-item')) {
            e.stopPropagation();
            return;
        }
        
        if (!listaContainer.classList.contains('show')) {
            showPlatosList(imagen.seccion, listaContainer);
        }
    });
}


function showPlatosList(seccion, container) {
    try {
        const platos = menuData[seccion];
        
        if (!platos || platos.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay platos disponibles en esta sección.</p>';
            container.style.display = 'block';
            return;
        }
        
        const titulo = document.createElement('h5');
        titulo.className = 'lista-titulo';
        titulo.textContent = getSeccionTitle(seccion);
        
        const platosList = document.createElement('ul');
        platosList.className = 'lista-platos';
        
        platos.forEach(plato => {
            const platoItem = createPlatoItem(plato);
            platosList.appendChild(platoItem);
        });
        

        const verCartaBtn = document.createElement('button');
        verCartaBtn.className = 'btn btn-outline-primary btn-sm mt-2';
        verCartaBtn.innerHTML = '<i class="bi bi-journal-text me-1"></i>Ver Carta Completa';
        verCartaBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            window.location.href = 'carta.html';
        });
        

        container.innerHTML = '';
        container.appendChild(titulo);
        container.appendChild(platosList);
        container.appendChild(verCartaBtn);
        container.style.display = 'block';
        

        setTimeout(() => {
            container.classList.add('show');
        }, 10);
        
    } catch (error) {
        container.innerHTML = '<p class="text-danger">Error al cargar los platos.</p>';
        container.style.display = 'block';
    }
}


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
    }
}


function hidePlatosList(container) {
    container.classList.remove('show');
    setTimeout(() => {
        container.style.display = 'none';
    }, 400);
}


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
    
    li.addEventListener('click', function(e) {
        e.stopPropagation();
        showPlatoDetails(plato);
    });
    
    return li;
}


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


function getSeccionTitle(seccion) {
    const titulos = {
        'entradas': 'Entradas',
        'platos_principales': 'Platos Principales',
        'postres': 'Postres',
        'bebidas': 'Bebidas'
    };
    return titulos[seccion] || seccion;
}

function showLoadingSpinner() {
    if (loadingSpinner) {
        loadingSpinner.style.display = 'block';
    }
}

function hideLoadingSpinner() {
    if (loadingSpinner) {
        loadingSpinner.style.display = 'none';
    }
}


function showErrorMessage(message) {
    Swal.fire({
        icon: 'error',
        title: 'Error',
        text: message,
        confirmButtonColor: '#B22222'
    });
}
