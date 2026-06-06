# 🏗️ Arquitectura Técnica - Las Recetas de Mamá

## Visión General

La aplicación está diseñada con una **arquitectura desacoplada y escalable** que permite:
- Funcionamiento actual completamente estático (GitHub Pages)
- Migración futura fácil a backends como Supabase o Firebase
- Separación clara de responsabilidades
- Código mantenible y extensible

## Capas de Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                    UI Layer (app.js)                        │
│  Renderizado, eventos, navegación, interacción del usuario  │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│              Business Logic Layer                           │
│  - AudioService: Web Speech API                            │
│  - FavoritesService: localStorage                          │
│  - Validación y transformación de datos                    │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│            RecipeService (Data Layer)                       │
│  INTERFAZ ÚNICA - Independiente de la fuente de datos     │
│  - getRecipesByCategory()                                  │
│  - getRecipeById()                                         │
│  - searchRecipes()                                         │
│  - getAllRecipes()                                         │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│            Data Source (Intercambiable)                    │
│                                                             │
│  ACTUAL:                FUTURO:                            │
│  ├─ JSON Files         ├─ Supabase                         │
│  │  ├─ comidas.json    ├─ Firebase                         │
│  │  ├─ masas.json      ├─ REST API                         │
│  │  ├─ dulces.json     ├─ GraphQL                          │
│  │  └─ bebidas.json    └─ Otra BD                          │
│  │                                                         │
│  └─ localStorage (favoritos)                              │
└─────────────────────────────────────────────────────────────┘
```

## Módulos y Responsabilidades

### 1. **RecipeService.js** (Data Access Layer)
**Responsabilidad**: Proporcionar interfaz única para acceder a recetas

**Métodos públicos**:
```javascript
getRecipesByCategory(category)  // Array de recetas
getRecipeById(recipeId)          // Objeto receta o null
getAllRecipes()                  // Array de todas las recetas
searchRecipes(term)              // Array de recetas que coinciden
getFeaturedRecipes()             // Array de recetas destacadas
getCategoryInfo(category)        // Objeto con info de categoría
getAllCategories()               // Array de todas las categorías
```

**Punto de extensión**:
```javascript
// ACTUAL: Obtiene de JSON
async getRecipesByCategory(category) {
  const response = await fetch(`./data/${category}.json`)
  const data = await response.json()
  return data[category] || []
}

// FUTURO: Obtener de Supabase/Firebase/API
async getRecipesByCategory(category) {
  const { data } = await supabase
    .from('recipes')
    .select('*')
    .eq('categoria', category)
  return data
}
```

### 2. **AudioService.js** (Audio Control)
**Responsabilidad**: Gestionar reproducción de audio de recetas

**Métodos públicos**:
```javascript
playRecipe(recipe, onStart, onEnd)  // Reproducir receta
pause()                              // Pausar
resume()                             // Reanudar
stop()                               // Detener
setRate(rate)                        // Cambiar velocidad
isPlaying()                          // Está reproduciendo?
isSupported()                        // ¿Soporta Web Speech?
playAudioFile(path, onEnd)          // FUTURO: reproducir MP3
```

**Características**:
- Web Speech API nativa (español)
- Velocidad ajustable
- Estados: playing, paused, stopped
- Callbacks para UI updates

### 3. **FavoritesService.js** (Preferences Storage)
**Responsabilidad**: Gestionar recetas favoritas

**Métodos públicos**:
```javascript
add(recipeId)          // Agregar favorito
remove(recipeId)       // Remover favorito
toggle(recipeId)       // Alternar (add/remove)
isFavorite(recipeId)   // ¿Es favorito?
getAll()               // Array de IDs favoritos
getCount()             // Cantidad de favoritos
clear()                // Limpiar todos
```

**Storage**: 
- Clave: `mama_favoritos`
- Formato: JSON Array de IDs
- Ubicación: localStorage del navegador

**Eventos Custom**:
```javascript
document.addEventListener('favorites:favoriteAdded', (e) => {
  // e.detail = recipeId
})
document.addEventListener('favorites:favoriteRemoved', (e) => {
  // e.detail = recipeId
})
```

### 4. **app.js** (UI Controller)
**Responsabilidad**: Lógica de interfaz y navegación

**Clases principales**:
- `App`: Controlador principal
  - `init()`: Inicialización
  - `setupNavigation()`: Configurar navegación
  - `setupSearch()`: Configurar búsqueda
  - `renderHome()`: Mostrar página principal
  - `renderCategory()`: Mostrar categoría
  - `renderRecipe()`: Mostrar receta individual
  - `performSearch()`: Ejecutar búsqueda
  - `createRecipesGrid()`: Renderizar grid de recetas
  - `createAudioControls()`: Renderizar controles de audio

**Flujo de navegación**:
```
Home
├─ Categoría (Comidas | Masas | Dulces | Bebidas)
│  └─ Receta Individual
├─ Favoritos (si hay)
├─ Destacadas (si hay)
└─ Búsqueda (resultados dinámicos)
```

### 5. **utils.js** (Helper Functions)
**Responsabilidad**: Utilidades generales

**Funciones**:
- DOM: `clearElement()`, `addClass()`, `removeClass()`, etc.
- Strings: `escapeHTML()`, `formatCategory()`
- Helpers: `debounce()`, `throttle()`, `smoothScroll()`
- Logging: `log()`, `getFormattedDate()`
- PWA: `registerServiceWorker()`, `isOnline()`

## Flujo de Datos

### Lectura de Receta (Simple)
```
1. Usuario clica en "Ver Receta"
   ↓
2. app.renderRecipe(recipeId)
   ↓
3. recipeService.getRecipeById(recipeId)
   ↓
4. fetch('./data/categoria.json')  [ACTUAL]
   o supabase.from('recipes').select() [FUTURO]
   ↓
5. Retorna objeto receta
   ↓
6. app.js renderiza HTML con datos
```

### Búsqueda (Más complejo)
```
1. Usuario escribe en search input
   ↓
2. debounce(300ms) → performSearch(term)
   ↓
3. recipeService.searchRecipes(term)
   ↓
4. Para cada categoría: fetch JSON y filtrar
   ↓
5. Retorna array de recetas que coinciden
   ↓
6. app.js renderiza grid de resultados
```

### Favoritos (Local)
```
1. Usuario clica botón favorito
   ↓
2. favoritesService.toggle(recipeId)
   ↓
3. Agrega/remueve de Set en memoria
   ↓
4. Guarda en localStorage
   ↓
5. Dispara evento 'favorites:favoriteAdded/Removed'
   ↓
6. UI se actualiza (corazón emoji)
```

## Patrones de Diseño Utilizados

### 1. **Singleton Pattern**
Cada servicio existe en una única instancia global:
```javascript
const recipeService = new RecipeService()
const audioService = new AudioService()
const favoritesService = new FavoritesService()
```

### 2. **Service Layer Pattern**
Abstracción de la capa de datos:
```javascript
// UI no conoce detalles de origen de datos
const recipes = await recipeService.getRecipesByCategory('comidas')
```

### 3. **Observer Pattern**
Para eventos de favoritos:
```javascript
document.addEventListener('favorites:favoriteAdded', callback)
```

### 4. **Debounce Pattern**
Para búsqueda eficiente:
```javascript
const debounced = debounce(performSearch, 300)
searchInput.addEventListener('input', debounced)
```

## Estructura de Datos

### Receta JSON
```json
{
  "id": "identificador-unico",
  "nombre": "Nombre de la Receta",
  "categoria": "comidas|masas|dulces|bebidas",
  "tiempo": "30 minutos",
  "dificultad": "Fácil|Media|Difícil",
  "porciones": 4,
  "ingredientes": [
    "ingrediente 1",
    "ingrediente 2"
  ],
  "preparacion": [
    "paso 1",
    "paso 2"
  ],
  "consejos": [
    "consejo 1"
  ],
  "notasFamiliares": "Texto emocional",
  "destacada": true,
  "audioFile": "nombre-archivo.mp3"
}
```

### Favoritos (localStorage)
```javascript
localStorage.getItem('mama_favoritos')
// Retorna: JSON string
// Ejemplo: '["sopa-mani","cunape","flan"]'
```

## Decisiones de Diseño

### ✅ Por qué sin frameworks
- **Pro**: Carga rápida, cero dependencias, fácil de mantener
- **Pro**: Perfect para GitHub Pages
- **Pro**: Fácil entender el código completo
- **Contra**: Más código manual de UI

### ✅ Por qué localStorage para favoritos
- **Pro**: Simple, rápido, no requiere backend
- **Pro**: Funciona offline
- **Contra**: Solo en ese dispositivo/navegador

### ✅ Por qué Web Speech API
- **Pro**: Nativo, sin dependencias, gratis
- **Pro**: Funciona offline
- **Contra**: No soportado en algunos navegadores antiguos

### ✅ Por qué arquitectura desacoplada
- **Pro**: Migración fácil a backend
- **Pro**: Testing más sencillo
- **Pro**: Cambios sin afectar UI

## Escalabilidad

### Cuando migres a Supabase/Firebase

1. **Cambios necesarios**: Solo RecipeService.js
2. **Cambios en UI**: NINGUNO
3. **Cambios en utils**: Mínimos (si necesitas autenticación)

### Schema para Supabase (ejemplo)
```sql
CREATE TABLE recipes (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  categoria TEXT NOT NULL,
  tiempo TEXT,
  dificultad TEXT,
  porciones INTEGER,
  ingredientes TEXT[] NOT NULL,
  preparacion TEXT[] NOT NULL,
  consejos TEXT[],
  notasFamiliares TEXT,
  destacada BOOLEAN DEFAULT false,
  audioFile TEXT,
  createdAt TIMESTAMP DEFAULT now(),
  updatedAt TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_recipes_categoria ON recipes(categoria);
CREATE INDEX idx_recipes_destacada ON recipes(destacada);
```

## Performance Considerations

### Optimizaciones Actuales
- ✅ Caché de datos en memoria (RecipeService)
- ✅ Búsqueda con debounce (300ms)
- ✅ Service Worker con caché inteligente
- ✅ Lazy loading de componentes (renderización bajo demanda)

### Futuras Optimizaciones
- [ ] Paginación de resultados grandes
- [ ] Caché más agresivo con IndexedDB
- [ ] Búsqueda con Trie data structure
- [ ] Compresión de assets

## Accesibilidad en la Arquitectura

### Consideraciones de Diseño
- ✅ Semántica HTML5 correcta
- ✅ ARIA labels en elementos interactivos
- ✅ Navegación con teclado
- ✅ Focus management
- ✅ Texto escalable (variables CSS)
- ✅ Alto contraste

### Para Mejorar
- [ ] Dark mode automático
- [ ] Mayor soportescreen readers
- [ ] Shortcuts de teclado documentados

## Testing Strategy

### Pruebas Manuales (Actuales)
- [ ] Crear, leer, buscar recetas
- [ ] Agregar/remover favoritos
- [ ] Reproducir audio
- [ ] Offline functionality
- [ ] Responsive en diferentes pantallas

### Pruebas Automatizadas (Futuro)
```javascript
// Ejemplo con Jest
describe('RecipeService', () => {
  test('getRecipesByCategory debería retornar array', async () => {
    const recipes = await recipeService.getRecipesByCategory('comidas')
    expect(Array.isArray(recipes)).toBe(true)
  })
})
```

## Documentación del Código

### Estilo de Comentarios
```javascript
/**
 * Descripción de la función
 * @param {type} paramName - Descripción del parámetro
 * @returns {type} - Descripción del retorno
 */
```

Todas las funciones públicas deben tener JSDoc.

## Gitflow

```
main (producción en GitHub Pages)
  ├─ feature/nueva-receta
  ├─ feature/mejora-ui
  ├─ feature/supabase-migration
  ├─ bugfix/audio-issue
  └─ docs/actualizacion-readme
```

## Seguridad

### Preocupaciones Mitigadas
- ✅ XSS: HTML escape en todos los textos dinámicos
- ✅ Inyección: Validación de IDs
- ✅ CSRF: GET-only en operaciones, no estado cambia con POST
- ✅ Datos sensibles: Ninguno en localStorage

### Cuando Agregues Backend
- [ ] HTTPS obligatorio
- [ ] Validación servidor-side
- [ ] Autenticación si es necesario
- [ ] Rate limiting en API

---

**Arquitectura Versión**: 1.0  
**Último actualizado**: Junio 2024  
**Mantenedor**: Familia
