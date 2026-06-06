/**
 * utils.js
 * Funciones utilitarias globales
 */

/**
 * Obtener parámetro de URL
 * @param {string} paramName - Nombre del parámetro
 * @returns {string|null}
 */
function getQueryParam(paramName) {
  const params = new URLSearchParams(window.location.search);
  return params.get(paramName);
}

/**
 * Crear elemento HTML seguro
 * @param {string} html - HTML a crear
 * @returns {HTMLElement}
 */
function createElementFromHTML(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.firstElementChild;
}

/**
 * Limpiar elemento (remover todos los hijos)
 * @param {HTMLElement} element - Elemento a limpiar
 */
function clearElement(element) {
  while (element.firstChild) {
    element.removeChild(element.firstChild);
  }
}

/**
 * Agregar clase si no existe
 * @param {HTMLElement} element - Elemento
 * @param {string} className - Clase a agregar
 */
function addClass(element, className) {
  if (element && !element.classList.contains(className)) {
    element.classList.add(className);
  }
}

/**
 * Remover clase
 * @param {HTMLElement} element - Elemento
 * @param {string} className - Clase a remover
 */
function removeClass(element, className) {
  if (element) {
    element.classList.remove(className);
  }
}

/**
 * Alternar clase
 * @param {HTMLElement} element - Elemento
 * @param {string} className - Clase a alternar
 */
function toggleClass(element, className) {
  if (element) {
    element.classList.toggle(className);
  }
}

/**
 * Verificar si un elemento tiene una clase
 * @param {HTMLElement} element - Elemento
 * @param {string} className - Clase a verificar
 * @returns {boolean}
 */
function hasClass(element, className) {
  return element && element.classList.contains(className);
}

/**
 * Formatear cadena de categoría
 * @param {string} category - Categoría
 * @returns {string}
 */
function formatCategory(category) {
  const categories = {
    comidas: 'Comidas',
    masas: 'Masas',
    dulces: 'Dulces',
    bebidas: 'Bebidas'
  };
  return categories[category] || category;
}

/**
 * Escape HTML para seguridad
 * @param {string} text - Texto a escapar
 * @returns {string}
 */
function escapeHTML(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Registrar service worker
 */
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js')
      .then(registration => {
        console.log('Service Worker registrado correctamente:', registration);
      })
      .catch(error => {
        console.log('Error al registrar Service Worker:', error);
      });
  }
}

/**
 * Verificar si está en conexión
 * @returns {boolean}
 */
function isOnline() {
  return navigator.onLine;
}

/**
 * Ejecutar cuando el documento está listo
 * @param {Function} callback - Función a ejecutar
 */
function onReady(callback) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', callback);
  } else {
    callback();
  }
}

/**
 * Debounce - Ejecutar función después de cierto tiempo sin invocaciones
 * @param {Function} func - Función a ejecutar
 * @param {number} wait - Tiempo de espera en ms
 * @returns {Function}
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Throttle - Ejecutar función máximo una vez cada cierto tiempo
 * @param {Function} func - Función a ejecutar
 * @param {number} limit - Límite de tiempo en ms
 * @returns {Function}
 */
function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Animar elemento con fade in
 * @param {HTMLElement} element - Elemento a animar
 */
function fadeIn(element) {
  element.style.opacity = '0';
  element.classList.add('animate-fade-in');
  setTimeout(() => {
    element.style.opacity = '1';
  }, 10);
}

/**
 * Hacer scroll a un elemento suavemente
 * @param {HTMLElement} element - Elemento
 * @param {number} offset - Offset en pixels
 */
function smoothScroll(element, offset = 0) {
  const top = element.getBoundingClientRect().top + window.pageYOffset - offset;
  window.scrollTo({
    top: top,
    behavior: 'smooth'
  });
}

/**
 * Copiar texto al portapapeles
 * @param {string} text - Texto a copiar
 * @returns {Promise}
 */
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Error al copiar:', err);
    return false;
  }
}

/**
 * Obtener hora y fecha legible
 * @returns {string}
 */
function getFormattedDate() {
  const options = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  return new Date().toLocaleDateString('es-ES', options);
}

/**
 * Obtener hora legible
 * @returns {string}
 */
function getFormattedTime() {
  const options = { 
    hour: '2-digit', 
    minute: '2-digit' 
  };
  return new Date().toLocaleTimeString('es-ES', options);
}

/**
 * Log seguro con timestamp
 * @param {string} message - Mensaje
 * @param {*} data - Datos adicionales
 */
function log(message, data = null) {
  const timestamp = getFormattedTime();
  if (data) {
    console.log(`[${timestamp}] ${message}`, data);
  } else {
    console.log(`[${timestamp}] ${message}`);
  }
}
