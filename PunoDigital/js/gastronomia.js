/* ============================================
   PUNO DIGITAL — Gastronomía JS
   Manejo de cards de comida y modales dinámicos
   ============================================ */

document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('gastronomyGrid');
    
    // Obtener modal de Bootstrap
    let recipeModal;
    const modalEl = document.getElementById('recipeModal');
    if (modalEl) {
        recipeModal = new bootstrap.Modal(modalEl);
    }

    // Elementos del Modal
    const mTitle = document.getElementById('recipeModalLabel');
    const mImg = document.getElementById('modalFoodImg');
    const mDesc = document.getElementById('modalDesc');
    const mIngredients = document.getElementById('modalIngredients');
    const mPrep = document.getElementById('modalPrep');
    const mDato = document.getElementById('modalDatoCurioso');

    // Mapeo de Emojis por tipo
    const typeIcons = {
        'plato': '🍽️',
        'bebida': '☕',
        'postre': '🍰',
        'default': '🍲'
    };

    // Cargar datos
    const data = await window.loadPunoData();
    
    if (!data || !data.gastronomia) {
        grid.innerHTML = `<div class="col-12"><div class="alert alert-danger">No se pudieron cargar los datos de gastronomía.</div></div>`;
        return;
    }

    const items = data.gastronomia;
    let delay = 1;

    // Generar HTML de las cards
    items.forEach((item, index) => {
        const icon = typeIcons[item.tipo] || typeIcons['default'];
        
        // Columna
        const col = document.createElement('div');
        col.className = `col-lg-4 col-md-6 animate-on-scroll scale-in delay-${delay}`;
        
        // Card HTML
        col.innerHTML = `
            <div class="food-card" data-id="${item.id}">
                <div class="food-img">
                    <div class="food-img-placeholder" style="font-size: 5rem;">${icon}</div>
                </div>
                <div class="food-body">
                    <span class="food-type food-type-${item.tipo}">${item.tipo.toUpperCase()}</span>
                    <h5 class="food-title">${item.nombre}</h5>
                    <p class="food-desc">${item.descripcion}</p>
                    <button class="btn btn-sm btn-puno mt-2 view-recipe-btn">Ver Detalles</button>
                </div>
            </div>
        `;

        grid.appendChild(col);
        
        // Retardo para animación escalonada
        delay = delay >= 5 ? 1 : delay + 1;

        // Evento click a la card
        const cardEl = col.querySelector('.food-card');
        cardEl.addEventListener('click', () => openModal(item));
    });

    // Función para poblar y abrir el modal
    function openModal(item) {
        if (!recipeModal) return;

        mTitle.textContent = item.nombre;
        mImg.textContent = typeIcons[item.tipo] || typeIcons['default'];
        mDesc.textContent = item.descripcion;
        
        // Ingredientes
        mIngredients.innerHTML = '';
        if (item.ingredientes && item.ingredientes.length > 0) {
            item.ingredientes.forEach(ing => {
                const b = document.createElement('span');
                b.className = 'badge bg-puno-gold text-dark';
                b.textContent = ing;
                mIngredients.appendChild(b);
            });
        } else {
            mIngredients.innerHTML = '<span class="text-muted">No especificados</span>';
        }

        // Preparación
        mPrep.textContent = item.preparacion || "Proceso tradicional no detallado.";
        
        // Dato
        mDato.textContent = item.dato || "Tradición culinaria de Puno.";

        recipeModal.show();
    }
});
