/* ============================================
   PUNO DIGITAL — JavaScript Principal
   Theme toggle, Navbar, Scroll animations
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ============================================
    // 1. MODO OSCURO / CLARO (con persistencia localStorage)
    // ============================================
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const html = document.documentElement;

    // Cargar tema guardado o usar claro por defecto
    const savedTheme = localStorage.getItem('puno-theme') || 'light';
    html.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('puno-theme', newTheme);
            updateThemeIcon(newTheme);

            // Pequeña animación en el botón
            themeToggle.style.transform = 'rotate(360deg) scale(1.2)';
            setTimeout(() => {
                themeToggle.style.transform = '';
            }, 400);
        });
    }

    function updateThemeIcon(theme) {
        if (themeIcon) {
            themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
        }
    }

    // ============================================
    // 2. NAVBAR — Cambio de estilo al hacer scroll
    // ============================================
    const navbar = document.getElementById('mainNavbar');

    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });

        // Verificar estado inicial (por si la página se carga a mitad)
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        }
    }

    // ============================================
    // 3. NAV LINK ACTIVO — Resaltar página actual
    // ============================================
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // ============================================
    // 4. CERRAR MENÚ MÓVIL al hacer clic en un enlace
    // ============================================
    const navbarCollapse = document.getElementById('navbarNav');
    const navbarToggler = document.querySelector('.navbar-toggler');

    if (navbarCollapse && navbarToggler) {
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth < 992) {
                    const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                    if (bsCollapse) {
                        bsCollapse.hide();
                    }
                }
            });
        });
    }

    // ============================================
    // 5. SCROLL REVEAL — Animaciones al hacer scroll
    // ============================================
    const animatedElements = document.querySelectorAll('.animate-on-scroll');

    if (animatedElements.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                    // Dejar de observar después de animar (una sola vez)
                    observer.unobserve(entry.target);
                }
            });
        }, {
            root: null,        // viewport
            threshold: 0.15,   // 15% del elemento visible
            rootMargin: '0px 0px -50px 0px'
        });

        animatedElements.forEach(el => observer.observe(el));
    }

    // ============================================
    // 6. BOTÓN "VOLVER ARRIBA"
    // ============================================
    const backToTop = document.getElementById('backToTop');

    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        });

        backToTop.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // ============================================
    // 7. SMOOTH SCROLL para enlaces internos (#)
    // ============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // ============================================
    // 8. TOOLTIPS de Bootstrap (inicializar)
    // ============================================
    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipTriggerList.forEach(el => {
        new bootstrap.Tooltip(el);
    });

    // ============================================
    // 9. CONTADOR ANIMADO (para la sección de stats)
    // ============================================
    const counters = document.querySelectorAll('.stat-number[data-target]');

    if (counters.length > 0) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const counter = entry.target;
                    const target = parseInt(counter.getAttribute('data-target'));
                    const suffix = counter.getAttribute('data-suffix') || '';
                    const duration = 2000; // 2 segundos
                    const step = target / (duration / 16); // ~60fps
                    let current = 0;

                    const updateCounter = () => {
                        current += step;
                        if (current < target) {
                            counter.textContent = Math.floor(current).toLocaleString() + suffix;
                            requestAnimationFrame(updateCounter);
                        } else {
                            counter.textContent = target.toLocaleString() + suffix;
                        }
                    };

                    updateCounter();
                    counterObserver.unobserve(counter);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(counter => counterObserver.observe(counter));
    }

    // ============================================
    // 10. AÑO ACTUAL en el footer
    // ============================================
    const yearElement = document.getElementById('currentYear');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    // ============================================
    // 10. AÑO ACTUAL en el footer (ya existente arriba)
    // ============================================

}); // Fin de DOMContentLoaded

/* ============================================
   UTILIDAD GLOBAL: Cargar datos JSON
   Se define fuera de DOMContentLoaded para que
   esté disponible para destinos.js, gastronomia.js
   e itinerario.js inmediatamente.
   ============================================ */
let _punoDataCache = null;

window.loadPunoData = async function() {
    // Cache: si ya se cargó antes, reutilizar
    if (_punoDataCache) return _punoDataCache;

    try {
        const response = await fetch('data/puno-data.json');
        if (!response.ok) throw new Error('Error al cargar datos');
        _punoDataCache = await response.json();
        return _punoDataCache;
    } catch (error) {
        console.error('Error cargando datos:', error);
        console.info('Tip: Usa Live Server en VS Code para evitar errores CORS con archivos locales.');
        return null;
    }
};
