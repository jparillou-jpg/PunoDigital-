/* ============================================
   PUNO DIGITAL — Itinerario JS
   Validación de formularios y cálculos
   ============================================ */

document.addEventListener('DOMContentLoaded', async () => {
    
    const form = document.getElementById('itineraryForm');
    if (!form) return;

    // Inputs
    const fNombre = document.getElementById('nombreInput');
    const fEmail = document.getElementById('emailInput');
    const fFecha = document.getElementById('fechaInput');
    const fDias = document.getElementById('diasInput');
    const fViajeros = document.getElementById('viajerosInput');
    const fPresupuesto = document.getElementById('presupuestoInput');
    const checkboxes = document.querySelectorAll('.dest-check');
    const destError = document.getElementById('destError');

    // Elementos de UI
    const successAlert = document.getElementById('successAlert');
    const resultsContainer = document.getElementById('resultsContainer');
    const budgetAmount = document.getElementById('budgetAmount');
    const resViajeros = document.getElementById('resViajeros');
    const resDias = document.getElementById('resDias');
    const itineraryPreview = document.getElementById('itineraryPreview');

    // Establecer fecha mínima = hoy
    const today = new Date().toISOString().split('T')[0];
    fFecha.setAttribute('min', today);

    // Valores de presupuesto base por día
    const budgetBase = {
        'economico': 75,
        'moderado': 150,
        'premium': 300
    };

    // Obtener precios de destinos (desde JSON o hardcoded si falla)
    let destPrices = {};
    let destNames = {};
    
    try {
        const data = await window.loadPunoData();
        if (data && data.destinos) {
            data.destinos.forEach(d => {
                destPrices[d.id] = d.precioReferencial;
                destNames[d.id] = d.nombre;
            });
        }
    } catch (e) {
        console.warn("Usando precios fallback");
        destPrices = { 1:50, 2:30, 3:40, 4:60, 5:25, 6:20, 7:15, 8:15 };
        destNames = { 1:"Lago Titicaca", 2:"Islas de los Uros", 3:"Isla Taquile", 4:"Isla Amantaní", 5:"Sillustani", 6:"Cutimbo", 7:"Lampa", 8:"Chucuito" };
    }

    // VALIDACIÓN EN TIEMPO REAL
    function validateInput(input) {
        if (input.checkValidity()) {
            input.classList.remove('is-invalid');
            input.classList.add('is-valid');
            return true;
        } else {
            input.classList.remove('is-valid');
            input.classList.add('is-invalid');
            return false;
        }
    }

    [fNombre, fEmail, fFecha, fDias, fViajeros, fPresupuesto].forEach(input => {
        input.addEventListener('input', () => validateInput(input));
        input.addEventListener('change', () => validateInput(input));
    });

    function validateCheckboxes() {
        const isChecked = Array.from(checkboxes).some(cb => cb.checked);
        if (!isChecked) {
            checkboxes.forEach(cb => cb.classList.add('is-invalid'));
            destError.style.display = 'block';
            return false;
        } else {
            checkboxes.forEach(cb => {
                cb.classList.remove('is-invalid');
                cb.classList.add('is-valid');
            });
            destError.style.display = 'none';
            return true;
        }
    }

    checkboxes.forEach(cb => {
        cb.addEventListener('change', validateCheckboxes);
    });

    // SUBMIT
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Validar todo
        const isValidForm = [fNombre, fEmail, fFecha, fDias, fViajeros, fPresupuesto].map(validateInput).every(v=>v);
        const isCbValid = validateCheckboxes();

        if (isValidForm && isCbValid) {
            calcularGenerar();
        } else {
            // Scroll al primer error
            const firstError = document.querySelector('.is-invalid');
            if (firstError) firstError.scrollIntoView({behavior: 'smooth', block: 'center'});
        }
    });

    function calcularGenerar() {
        const dias = parseInt(fDias.value);
        const viajeros = parseInt(fViajeros.value);
        const presupuestoKey = fPresupuesto.value;
        const basePrice = budgetBase[presupuestoKey];

        // Obtener destinos seleccionados
        const selectedDests = [];
        let extraCost = 0;

        checkboxes.forEach(cb => {
            if (cb.checked) {
                const id = parseInt(cb.value);
                const nombre = cb.getAttribute('data-name');
                selectedDests.push(nombre);
                extraCost += (destPrices[id] || 25); // Fallback si no hay precio
            }
        });

        // Cálculo Total: (Base diario * días * viajeros) + (Costo destinos * viajeros)
        const totalCost = (basePrice * dias * viajeros) + (extraCost * viajeros);

        // Actualizar UI
        budgetAmount.textContent = `$${totalCost.toLocaleString()}`;
        resDias.textContent = dias;
        resViajeros.textContent = viajeros;

        // Generar Itinerario (Distribución simple de los destinos seleccionados)
        itineraryPreview.innerHTML = '';
        
        let destIndex = 0;
        
        for (let i = 1; i <= dias; i++) {
            const dayDiv = document.createElement('div');
            dayDiv.className = 'itinerary-day';
            
            // Si hay destinos seleccionados pendientes, asignamos 1 o 2 por día
            let activities = '';
            if (selectedDests.length > 0) {
                if (destIndex < selectedDests.length) {
                    activities = `Visita a: <strong>${selectedDests[destIndex]}</strong>`;
                    destIndex++;
                } else {
                    activities = "Día libre para recorrer la ciudad o descansar.";
                }
            } else {
                activities = "Aclimatación y recorrido local.";
            }

            dayDiv.innerHTML = `
                <h5>Día ${i}</h5>
                <p class="mb-0 text-secondary">${activities}</p>
            `;
            
            itineraryPreview.appendChild(dayDiv);
        }

        // Mostrar todo
        successAlert.classList.remove('d-none');
        resultsContainer.classList.remove('d-none');
        
        // Scroll a resultados
        resultsContainer.scrollIntoView({behavior: 'smooth', block: 'start'});
    }

});
