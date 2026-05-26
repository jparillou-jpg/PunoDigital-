/* ============================================
   PUNO DIGITAL — Destinos Turísticos
   Renderizado de tarjetas, filtros y mapa
   ============================================ */

document.addEventListener('DOMContentLoaded', async () => {

    // ============================================
    // 1. REFERENCIAS AL DOM
    // ============================================
    const grid = document.getElementById('destinationsGrid');
    const filterContainer = document.getElementById('filterButtons');

    // Si no estamos en la página de destinos, salir
    if (!grid) return;

    // ============================================
    // 2. CARGAR DATOS JSON
    // ============================================
    let datos = null;

    try {
        // Esperar a que loadPunoData esté disponible (definida en main.js)
        if (typeof window.loadPunoData === 'function') {
            datos = await window.loadPunoData();
        } else {
            // Fallback: intentar cargar directamente
            const response = await fetch('data/puno-data.json');
            if (!response.ok) throw new Error('Error al cargar datos');
            datos = await response.json();
        }
    } catch (error) {
        console.error('Error cargando datos de destinos:', error);
    }

    // Si no se pudieron cargar los datos, mostrar alerta
    if (!datos || !datos.destinos || datos.destinos.length === 0) {
        grid.innerHTML = `
            <div class="col-12" style="grid-column: 1 / -1;">
                <div class="alert alert-danger text-center" role="alert">
                    <i class="fas fa-exclamation-circle me-2"></i>
                    <strong>Error al cargar destinos.</strong> No se pudieron obtener los datos. 
                    Verifica tu conexión o intenta recargar la página.
                    <br><small class="text-muted mt-2 d-block">Tip: Si estás trabajando localmente, usa un servidor como Live Server en VS Code.</small>
                </div>
            </div>
        `;
        return;
    }

    const destinos = datos.destinos;

    // ============================================
    // 3. GRADIENTES POR CATEGORÍA
    // ============================================
    const gradientesPorCategoria = {
        naturaleza: 'linear-gradient(135deg, #4A7043 0%, #1B4D7A 50%, #87CEEB 100%)',
        cultural:   'linear-gradient(135deg, #8B3A2F 0%, #D4A017 50%, #F0C75E 100%)',
        arqueologia:'linear-gradient(135deg, #8B3A2F 0%, #6B2D23 50%, #A0522D 100%)',
        ciudad:     'linear-gradient(135deg, #0D2B45 0%, #1B4D7A 50%, #4A90C4 100%)'
    };

    // Íconos emoji por categoría (para el placeholder)
    const iconosPorCategoria = {
        naturaleza: '🌿',
        cultural:   '🎭',
        arqueologia:'🏛️',
        ciudad:     '🏘️'
    };

    // Etiquetas legibles por categoría
    const etiquetasPorCategoria = {
        naturaleza: 'Naturaleza',
        cultural:   'Cultural',
        arqueologia:'Arqueología',
        ciudad:     'Ciudad'
    };

    // ============================================
    // 4. RENDERIZAR TARJETAS DE DESTINOS
    // ============================================
    function renderizarDestinos(listaDestinos) {
        // Limpiar contenido previo (excepto <noscript>)
        const noscript = grid.querySelector('noscript');
        grid.innerHTML = '';
        if (noscript) grid.appendChild(noscript);

        listaDestinos.forEach((destino, index) => {
            const card = document.createElement('div');
            card.className = 'destination-card animate-on-scroll';
            card.setAttribute('data-categoria', destino.categoria);
            card.style.transitionDelay = `${index * 0.08}s`;

            // Construir lista de actividades con badges
            const actividadesHTML = destino.actividades
                .map(act => `<span class="badge bg-light text-dark me-1 mb-1" style="font-size: 0.75rem; font-weight: 500;">${act}</span>`)
                .join('');

            card.innerHTML = `
                <div class="card-puno">
                    <div class="card-img-wrapper">
                        <div class="card-img-placeholder" style="background: ${gradientesPorCategoria[destino.categoria] || gradientesPorCategoria.naturaleza};">
                            <span style="font-size: 2.5rem; position: relative; z-index: 1;">${iconosPorCategoria[destino.categoria] || '📍'}</span>
                        </div>
                        <div class="card-img-overlay-badge">
                            <span class="badge-puno badge-${destino.categoria}">
                                ${etiquetasPorCategoria[destino.categoria] || destino.categoria}
                            </span>
                        </div>
                    </div>
                    <div class="card-body">
                        <h3 class="card-title">${destino.nombre}</h3>
                        <p class="card-text">${destino.descripcionCorta}</p>
                        
                        <p class="mb-2" style="font-size: 0.9rem;">
                            <i class="fas fa-map-marker-alt text-puno-red me-2"></i>
                            <span class="text-secondary">${destino.ubicacion}</span>
                        </p>
                        <p class="mb-3" style="font-size: 0.9rem;">
                            <i class="fas fa-mountain text-puno-blue me-2"></i>
                            <span class="text-secondary">${destino.altitud}</span>
                        </p>
                        
                        <p class="mb-3" style="font-size: 0.88rem; font-style: italic;">
                            <span class="text-puno-gold"><i class="fas fa-star me-1"></i>Dato curioso:</span>
                            <span class="text-secondary">${destino.dato}</span>
                        </p>
                        
                        <div class="mt-auto">
                            <p class="mb-2" style="font-size: 0.8rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted);">
                                <i class="fas fa-hiking me-1"></i> Actividades
                            </p>
                            <div>${actividadesHTML}</div>
                        </div>
                    </div>
                </div>
            `;

            grid.appendChild(card);
        });

        // Reactivar observador de scroll para las nuevas tarjetas
        reactivarAnimacionesScroll();
    }

    // Renderizar todos los destinos inicialmente
    renderizarDestinos(destinos);

    // ============================================
    // 5. SISTEMA DE FILTROS
    // ============================================
    if (filterContainer) {
        const botonesFiltro = filterContainer.querySelectorAll('.filter-btn');

        botonesFiltro.forEach(boton => {
            boton.addEventListener('click', () => {
                // Actualizar botón activo
                botonesFiltro.forEach(b => b.classList.remove('active'));
                boton.classList.add('active');

                const filtro = boton.getAttribute('data-filter');
                const tarjetas = grid.querySelectorAll('.destination-card');

                tarjetas.forEach((tarjeta, index) => {
                    const categoria = tarjeta.getAttribute('data-categoria');

                    if (filtro === 'todos' || categoria === filtro) {
                        // Mostrar tarjeta con animación escalonada
                        tarjeta.classList.remove('hidden');
                        tarjeta.style.transitionDelay = `${index * 0.06}s`;
                    } else {
                        // Ocultar tarjeta
                        tarjeta.classList.add('hidden');
                        tarjeta.style.transitionDelay = '0s';
                    }
                });
            });
        });
    }

    // ============================================
    // 6. MAPA INTERACTIVO CON LEAFLET
    // ============================================
    const mapContainer = document.getElementById('map');

    if (mapContainer && typeof L !== 'undefined') {
        // Coordenadas centrales de Puno desde los datos geográficos
        const centroLat = datos.geografia?.centroMapa?.lat || -15.8402;
        const centroLng = datos.geografia?.centroMapa?.lng || -70.0219;
        const zoomInicial = datos.geografia?.zoom || 9;

        // Inicializar mapa
        const mapa = L.map('map', {
            scrollWheelZoom: false // Desactivar zoom con scroll para mejor UX
        }).setView([centroLat, centroLng], zoomInicial);

        // Capa de tiles — OpenStreetMap
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 18
        }).addTo(mapa);

        // Colores de marcadores según categoría
        const coloresCategoria = {
            naturaleza: '#4A7043',
            cultural:   '#D4A017',
            arqueologia:'#8B3A2F',
            ciudad:     '#4A90C4'
        };

        // Agregar marcadores para cada destino
        destinos.forEach(destino => {
            if (!destino.coordenadas) return;

            const { lat, lng } = destino.coordenadas;
            const color = coloresCategoria[destino.categoria] || '#1B4D7A';

            // Crear ícono personalizado con div circular coloreado
            const iconoCustom = L.divIcon({
                className: 'custom-marker',
                html: `<div style="
                    width: 32px; 
                    height: 32px; 
                    background: ${color}; 
                    border-radius: 50%; 
                    border: 3px solid white; 
                    box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 14px;
                    cursor: pointer;
                ">${iconosPorCategoria[destino.categoria] || '📍'}</div>`,
                iconSize: [32, 32],
                iconAnchor: [16, 16],
                popupAnchor: [0, -20]
            });

            // Contenido del popup
            const popupContent = `
                <div style="max-width: 260px; font-family: 'Nunito', sans-serif;">
                    <h5 style="font-family: 'Outfit', sans-serif; font-size: 1.05rem; font-weight: 700; color: #1B4D7A; margin-bottom: 0.5rem;">
                        ${destino.nombre}
                    </h5>
                    <span class="badge-puno badge-${destino.categoria}" style="
                        display: inline-block;
                        padding: 0.25rem 0.65rem;
                        border-radius: 50px;
                        font-weight: 600;
                        font-size: 0.7rem;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                        margin-bottom: 0.6rem;
                        background: ${destino.categoria === 'naturaleza' ? 'rgba(74,112,67,0.15)' :
                                      destino.categoria === 'cultural' ? 'rgba(212,160,23,0.15)' :
                                      destino.categoria === 'arqueologia' ? 'rgba(139,58,47,0.15)' :
                                      'rgba(74,144,196,0.15)'};
                        color: ${color};
                    ">${etiquetasPorCategoria[destino.categoria] || destino.categoria}</span>
                    <p style="font-size: 0.88rem; color: #555; line-height: 1.5; margin-bottom: 0.5rem;">
                        ${destino.descripcionCorta}
                    </p>
                    <p style="font-size: 0.82rem; color: #888; margin-bottom: 0;">
                        <i class="fas fa-map-marker-alt" style="color: #8B3A2F; margin-right: 4px;"></i>
                        ${destino.ubicacion}
                    </p>
                </div>
            `;

            L.marker([lat, lng], { icon: iconoCustom })
                .addTo(mapa)
                .bindPopup(popupContent, {
                    maxWidth: 280,
                    className: 'puno-popup'
                });
        });

        // Habilitar zoom con scroll al hacer clic en el mapa
        mapa.on('click', () => {
            mapa.scrollWheelZoom.enable();
        });

        // Desactivar zoom al salir del mapa
        mapa.on('mouseout', () => {
            mapa.scrollWheelZoom.disable();
        });
    }

    // ============================================
    // 7. REACTIVAR ANIMACIONES DE SCROLL
    // ============================================
    function reactivarAnimacionesScroll() {
        const elementos = document.querySelectorAll('.animate-on-scroll:not(.animated)');

        if (elementos.length === 0) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            root: null,
            threshold: 0.1,
            rootMargin: '0px 0px -30px 0px'
        });

        elementos.forEach(el => observer.observe(el));
    }

});
