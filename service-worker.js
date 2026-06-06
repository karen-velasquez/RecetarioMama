/**
 * service-worker.js
 * Service Worker para PWA
 * 
 * Proporciona:
 * - Funcionamiento offline
 * - Caché de recursos
 * - Sincronización en segundo plano
 */

const CACHE_NAME = 'mama-recetas-v2';
const URLS_TO_CACHE = [
  './',
  './index.html',
  './css/styles.css',
  './js/app.js',
  './js/RecipeService.js',
  './js/AudioService.js',
  './js/FavoritesService.js',
  './js/utils.js',
  './data/comidas.json',
  './data/masas.json',
  './data/dulces.json',
  './data/bebidas.json',
  './manifest.json'
];

/**
 * Event: install
 * Se ejecuta cuando se instala el service worker
 */
self.addEventListener('install', event => {
  console.log('Service Worker instalando...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Cachés abierto');
        return cache.addAll(URLS_TO_CACHE);
      })
      .then(() => self.skipWaiting())
      .catch(error => {
        console.error('Error al cachear recursos:', error);
      })
  );
});

/**
 * Event: activate
 * Se ejecuta cuando se activa el service worker
 */
self.addEventListener('activate', event => {
  console.log('Service Worker activando...');
  
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Eliminando caché antiguo:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

/**
 * Event: fetch
 * Estrategia de caché: Network first, falling back to cache
 * - Intenta obtener del servidor primero
 * - Si falla, usa el caché
 * - Perfecto para datos JSON que pueden cambiar
 */
self.addEventListener('fetch', event => {
  // Solo cachear peticiones GET
  if (event.request.method !== 'GET') {
    return;
  }

  const { request } = event;
  const url = new URL(request.url);

  // No cachear peticiones a otros dominios
  if (url.origin !== location.origin) {
    return;
  }

  // Estrategia Network First para archivos JSON
  if (request.url.includes('/data/')) {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          
          // Hacer copia del response
          const responseToCache = response.clone();
          
          caches.open(CACHE_NAME)
            .then(cache => {
              cache.put(request, responseToCache);
            });
          
          return response;
        })
        .catch(() => {
          return caches.match(request)
            .then(response => {
              return response || new Response('Offline - Datos no disponibles', {
                status: 503,
                statusText: 'Service Unavailable',
                headers: new Headers({
                  'Content-Type': 'text/plain'
                })
              });
            });
        })
    );
    return;
  }

  // Estrategia Cache First para archivos estáticos
  event.respondWith(
    caches.match(request)
      .then(response => {
        if (response) {
          return response;
        }

        return fetch(request)
          .then(response => {
            // No cachear respuestas no válidas
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Cachear respuesta válida
            const responseToCache = response.clone();
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(request, responseToCache);
              });

            return response;
          })
          .catch(() => {
            // Fallback a página offline si existe
            return caches.match('./index.html')
              .then(response => {
                return response || new Response('Offline', {
                  status: 503,
                  statusText: 'Service Unavailable'
                });
              });
          });
      })
  );
});

/**
 * Event: sync
 * Sincronización en segundo plano (cuando se conecta de nuevo)
 */
self.addEventListener('sync', event => {
  if (event.tag === 'sync-favorites') {
    event.waitUntil(
      // Aquí se podría sincronizar favoritos con un servidor en el futuro
      Promise.resolve()
    );
  }
});

/**
 * Event: push
 * Notificaciones push (futuro)
 */
self.addEventListener('push', event => {
  // Implementación futura para notificaciones push
});

console.log('Service Worker cargado correctamente');
