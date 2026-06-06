# 👨‍💻 Guía de Desarrollo - Extensión de la App

Guía para desarrolladores que quieran agregar funcionalidades o modificar "Las Recetas de Mamá".

## 🏗️ Estructura del Proyecto

```
RecetarioMama/
├── index.html                 # Estructura HTML (punto de entrada)
├── manifest.json              # Configuración PWA
├── service-worker.js          # Cache y funcionamiento offline
│
├── css/
│   └── styles.css             # Estilos completos (sistemas de variables)
│
├── js/
│   ├── app.js                 # Controlador principal (UI logic)
│   ├── RecipeService.js       # Capa de datos (DESACOPLADA)
│   ├── AudioService.js        # Gestión de audio
│   ├── FavoritesService.js    # Gestión de favoritos
│   └── utils.js               # Funciones utilitarias
│
├── data/
│   ├── comidas.json           # Datos de comidas
│   ├── masas.json             # Datos de masas
│   ├── dulces.json            # Datos de dulces
│   └── bebidas.json           # Datos de bebidas
│
├── README.md                  # Documentación general
├── ARCHITECTURE.md            # Documentación técnica
├── MIGRATION_GUIDE.md         # Guía de migración a BDD
├── DEPLOYMENT.md              # Guía de despliegue
└── USER_GUIDE.md              # Guía de usuario
```

## 🎯 Tareas Comunes de Desarrollo

### 1. Agregar Nueva Receta

**Ubicación**: `data/categoria.json`

**Estructura**:
```json
{
  "comidas": [
    {
      "id": "identificador-unico",
      "nombre": "Nombre Receta",
      "categoria": "comidas",
      "tiempo": "30 minutos",
      "dificultad": "Media",
      "porciones": 4,
      "ingredientes": [
        "ingrediente 1",
        "ingrediente 2"
      ],
      "preparacion": [
        "Paso 1",
        "Paso 2"
      ],
      "consejos": [
        "Consejo 1"
      ],
      "notasFamiliares": "Texto emocional",
      "destacada": false,
      "audioFile": null
    }
  ]
}
```

**Notas**:
- `id`: Único, sin espacios, minúsculas
- `categoria`: comidas, masas, dulces, bebidas
- `dificultad`: "Fácil", "Media", "Difícil"
- `destacada`: true solo para recetas que quieras destacar
- `audioFile`: null o nombre del archivo MP3 (futuro)

### 2. Agregar Nueva Categoría

**Pasos**:

1. **Crear archivo de datos**
   - `data/nueva-categoria.json`
   - Estructura igual a otros archivos

2. **Actualizar RecipeService.js**
   ```javascript
   this.categories = ['comidas', 'masas', 'dulces', 'bebidas', 'nueva-categoria']
   ```

3. **Actualizar getCategoryInfo()**
   ```javascript
   getCategoryInfo(category) {
     const categoryData = {
       // ... existing
       nueva_categoria: {
         name: 'Nueva Categoría',
         emoji: '🔥',
         description: 'Descripción'
       }
     }
   }
   ```

4. **Agregar a navegación en index.html**
   ```html
   <a href="#" class="nav-link" data-nav="category-nueva-categoria">🔥 Nueva</a>
   ```

### 3. Cambiar Colores y Estilos

**Ubicación**: `css/styles.css`

**Variables principales**:
```css
:root {
  --color-crema: #faf6f1;
  --color-beige: #e8dcc8;
  --color-cafe: #8b7355;
  --color-verde-salvia: #9cab9b;
  --color-terracota: #c9744f;
}
```

**Ejemplo**: Cambiar el color principal
```css
:root {
  --color-cafe: #5c4a3a;  /* Más oscuro */
}
```

### 4. Cambiar Tipografía

En `css/styles.css`:

```css
:root {
  --font-size-base: 22px;     /* Tamaño base */
  --font-size-lg: 26px;       /* Más grande */
  --font-size-xl: 32px;       /* Aún más grande */
}
```

Para accesibilidad, mantén mínimo 20px.

### 5. Agregar Funcionalidad de Audio MP3

**Ubicación**: `AudioService.js`

**Cambios necesarios**:

1. **Detectar archivo MP3**:
   ```javascript
   playRecipe(recipe, onStart, onEnd) {
     if (recipe.audioFile) {
       this.playAudioFile(`./audio/${recipe.audioFile}`, onEnd)
     } else {
       this.playSpeechSynthesis(recipe, onStart, onEnd)
     }
   }
   ```

2. **Implementar reproducción MP3**:
   ```javascript
   playAudioFile(filePath, onEnd) {
     const audio = new Audio(filePath)
     audio.play()
     audio.onended = onEnd
   }
   ```

3. **Agregar archivos MP3** en `audio/`
   - Nombrar: `id-de-receta.mp3`
   - Formato: MP3 de buena calidad

### 6. Agregar Búsqueda Avanzada

**Ubicación**: `RecipeService.js`

**Agregar método**:
```javascript
async searchByIngredients(ingredients) {
  const allRecipes = await this.getAllRecipes()
  return allRecipes.filter(recipe => {
    return ingredients.every(ing =>
      recipe.ingredientes.some(recipeIng =>
        recipeIng.toLowerCase().includes(ing.toLowerCase())
      )
    )
  })
}
```

**Usar en UI**:
```javascript
const recipes = await recipeService.searchByIngredients(['maní', 'caldo'])
```

### 7. Agregar Filtros Avanzados

**Ubicación**: `app.js`

**Ejemplo**: Filtrar por dificultad
```javascript
async filterByDifficulty(difficulty) {
  const allRecipes = await recipeService.getAllRecipes()
  return allRecipes.filter(r => r.dificultad === difficulty)
}
```

### 8. Agregar Impresión de Recetas

**En `css/styles.css`** ya existe:
```css
@media print {
  .header, .footer, .nav, .search-section {
    display: none;
  }
}
```

**Agregar botón en `app.js`**:
```javascript
const printBtn = document.createElement('button')
printBtn.textContent = '🖨️ Imprimir'
printBtn.addEventListener('click', () => {
  window.print()
})
```

### 9. Agregar Dark Mode

**En `css/styles.css`**:
```css
@media (prefers-color-scheme: dark) {
  :root {
    --color-crema: #2a2825;
    --color-negro: #f5f1ed;
  }
}
```

**JavaScript para toggle manual**:
```javascript
function toggleDarkMode() {
  document.documentElement.style.colorScheme = 
    document.documentElement.style.colorScheme === 'dark' ? 'light' : 'dark'
  localStorage.setItem('darkMode', document.documentElement.style.colorScheme)
}
```

### 10. Exportar Recetas a JSON

**En `utils.js`**:
```javascript
function exportRecipesAsJSON(recipes) {
  const dataStr = JSON.stringify(recipes, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(dataBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = `recetas-${new Date().toISOString()}.json`
  link.click()
}
```

## 🔌 APIs y Métodos Disponibles

### RecipeService

```javascript
// Obtener recetas
await recipeService.getRecipesByCategory('comidas')
await recipeService.getRecipeById('sopa-mani')
await recipeService.getAllRecipes()
await recipeService.getFeaturedRecipes()

// Buscar
await recipeService.searchRecipes('maní')

// Categorías
recipeService.getCategoryInfo('comidas')
recipeService.getAllCategories()

// Cache
recipeService.clearCache()
```

### AudioService

```javascript
// Reproducción
audioService.playRecipe(recipe, onStart, onEnd)
audioService.pause()
audioService.resume()
audioService.stop()

// Control
audioService.setRate(1.25)
audioService.isPlaying()
audioService.isSupported()
```

### FavoritesService

```javascript
// Gestión
favoritesService.add(recipeId)
favoritesService.remove(recipeId)
favoritesService.toggle(recipeId)

// Query
favoritesService.isFavorite(recipeId)
favoritesService.getAll()
favoritesService.getCount()

// Storage
favoritesService.clear()
```

### Utils

```javascript
// DOM
clearElement(element)
addClass(element, className)
removeClass(element, className)
toggleClass(element, className)

// Helpers
debounce(func, wait)
throttle(func, limit)
smoothScroll(element)
fadeIn(element)

// Strings
escapeHTML(text)
formatCategory(category)

// PWA
registerServiceWorker()
isOnline()
```

## 🧪 Desarrollo Local

### Servir Localmente

**Opción 1: Python 3**
```bash
python -m http.server 8000
# Luego: http://localhost:8000
```

**Opción 2: Node.js**
```bash
npx http-server
```

**Opción 3: VS Code Live Server**
- Instala extensión "Live Server"
- Right-click en index.html → "Open with Live Server"

### Debugging

**Abrir DevTools**: F12 o Ctrl+Shift+I

**Tabs útiles**:
- **Console**: Ver errores y logs
- **Network**: Ver peticiones fetch
- **Application**: Ver localStorage y Service Worker
- **Performance**: Analizar velocidad

## 🐛 Debugging Común

### "RecipeService no está definido"

**Solución**: Verifica que está cargado en index.html antes de app.js

```html
<!-- Correcto -->
<script src="./js/RecipeService.js"></script>
<script src="./js/app.js"></script>
```

### Audio no funciona

```javascript
// En consola
audioService.isSupported()  // Debe ser true
audioService.voices         // Debe tener voces
```

### Búsqueda muy lenta

```javascript
// Verificar caché
console.log(recipeService.recipesCache)

// Limpiar caché si es necesario
recipeService.clearCache()
```

## 📝 Estándares de Código

### Comentarios

```javascript
/**
 * Descripción breve de la función
 * @param {type} param1 - Descripción
 * @returns {type} - Descripción del retorno
 */
function myFunction(param1) {
  // Implementación
}
```

### Nombres

- **Funciones**: camelCase `getRecipeById()`
- **Clases**: PascalCase `AudioService`
- **Constantes**: UPPER_SNAKE_CASE `CACHE_NAME`
- **Selectores CSS**: kebab-case `.audio-button`

### Indentación

- 2 espacios para indentación
- No uses tabs
- Máximo 80 caracteres por línea

## 🚀 Performance

### Optimizaciones Actuales

- ✅ Caché de datos en memoria
- ✅ Debounce en búsqueda (300ms)
- ✅ Service Worker caché inteligente
- ✅ CSS minificado

### Posibles Mejoras

- [ ] Compresión gzip
- [ ] Minificación de JS
- [ ] Compresión de imágenes
- [ ] Tree shaking de código no usado

### Medir Performance

```javascript
// En consola
performance.mark('start')
// ... código a medir ...
performance.mark('end')
performance.measure('mi-medida', 'start', 'end')
console.log(performance.getEntriesByName('mi-medida'))
```

## ✅ Checklist antes de Producción

- [ ] Búsqueda funciona correctamente
- [ ] Audio funciona en todos los navegadores
- [ ] Favoritos se guardan y persisten
- [ ] Responsive en móvil, tablet, desktop
- [ ] PWA se instala correctamente
- [ ] Funciona offline
- [ ] No hay errores en consola
- [ ] Performance score > 90
- [ ] Accesibilidad correcta (Tab navigation)
- [ ] Contraste de colores suficiente

## 🔄 Git Workflow

### Crear rama para feature

```bash
git checkout -b feature/nueva-funcionalidad
# Haz cambios
git add .
git commit -m "Agregar nueva funcionalidad"
git push origin feature/nueva-funcionalidad
# Abre Pull Request en GitHub
```

### Merge a main

```bash
git checkout main
git pull origin main
git merge feature/nueva-funcionalidad
git push origin main
```

## 📚 Recursos Útiles

- [MDN Web Docs](https://developer.mozilla.org/es/)
- [Web APIs](https://developer.mozilla.org/es/docs/Web/API)
- [CSS Reference](https://developer.mozilla.org/es/docs/Web/CSS)
- [JavaScript Basics](https://developer.mozilla.org/es/docs/Web/JavaScript)

## 🆘 Preguntas Frecuentes

### ¿Puedo usar jQuery o Bootstrap?

**No, por diseño**:
- La app es vanilla para mantenerla ligera
- Todos los estilos son CSS puro
- Facilita la migración futura

### ¿Puedo cambiar la estructura HTML?

**Sí**, pero:
- Mantén los IDs: `main-content`, `search-input`
- Respeta la semántica HTML5
- Verifica que siga funcionando

### ¿Cómo agrego un backend?

Ver `MIGRATION_GUIDE.md` para instrucciones detalladas.

### ¿Puedo monetizar la app?

**Sí**, pero:
- La app es open source
- Respeta la licencia
- Considera agradecer al proyecto original

---

**Versión**: 1.0  
**Última actualización**: Junio 2024  
**Para desarrolladores**: Senior y Junior bienvenidos
