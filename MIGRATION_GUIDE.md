# 📚 Guía de Migración a Backend

Esta guía proporciona instrucciones paso a paso para migrar de JSON estático a Supabase o Firebase.

## 🚀 Migración a Supabase

### Paso 1: Preparación en Supabase

1. **Crear cuenta en Supabase**
   - Accede a https://supabase.com
   - Crea un nuevo proyecto
   - Anota tu URL y API Key (anon key)

2. **Crear tabla de recetas**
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

3. **Insertar datos**
   - Exporta datos de JSON a CSV
   - Importa en Supabase editor o usa SQL

### Paso 2: Instalar Supabase Client

```bash
npm install @supabase/supabase-js
```

### Paso 3: Crear nuevo RecipeService

Reemplaza `js/RecipeService.js`:

```javascript
/**
 * RecipeService.js - Versión Supabase
 * Conecta a base de datos Supabase
 */

import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://tu-proyecto.supabase.co'
const SUPABASE_ANON_KEY = 'tu-anon-key'

class RecipeService {
  constructor() {
    this.supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    this.categories = ['comidas', 'masas', 'dulces', 'bebidas']
    this.recipesCache = {}
  }

  async getRecipesByCategory(category) {
    if (!this.categories.includes(category)) {
      throw new Error(`Categoría no válida: ${category}`)
    }

    if (this.recipesCache[category]) {
      return this.recipesCache[category]
    }

    try {
      const { data, error } = await this.supabase
        .from('recipes')
        .select('*')
        .eq('categoria', category)

      if (error) throw error

      this.recipesCache[category] = data || []
      return this.recipesCache[category]
    } catch (error) {
      console.error(`Error al obtener recetas de ${category}:`, error)
      return []
    }
  }

  async getRecipeById(recipeId) {
    try {
      const { data, error } = await this.supabase
        .from('recipes')
        .select('*')
        .eq('id', recipeId)
        .single()

      if (error && error.code !== 'PGRST116') throw error
      return data || null
    } catch (error) {
      console.error(`Error al obtener receta ${recipeId}:`, error)
      return null
    }
  }

  async getAllRecipes() {
    try {
      const { data, error } = await this.supabase
        .from('recipes')
        .select('*')

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error al obtener todas las recetas:', error)
      return []
    }
  }

  async searchRecipes(searchTerm) {
    const term = searchTerm.toLowerCase().trim()
    if (!term) return []

    try {
      const { data, error } = await this.supabase
        .from('recipes')
        .select('*')
        .or(`nombre.ilike.%${term}%,categoria.ilike.%${term}%`)

      if (error) throw error

      // Filtrar por ingredientes (busca en array)
      return (data || []).filter(recipe =>
        recipe.ingredientes.some(ing => ing.toLowerCase().includes(term))
      )
    } catch (error) {
      console.error('Error al buscar recetas:', error)
      return []
    }
  }

  async getFeaturedRecipes() {
    try {
      const { data, error } = await this.supabase
        .from('recipes')
        .select('*')
        .eq('destacada', true)

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error al obtener recetas destacadas:', error)
      return []
    }
  }

  getCategoryInfo(category) {
    const categoryData = {
      comidas: {
        name: 'Comidas',
        emoji: '🍲',
        description: 'Platos principales y sopas tradicionales'
      },
      masas: {
        name: 'Masas',
        emoji: '🥐',
        description: 'Panes, empanadas y recetas con harina'
      },
      dulces: {
        name: 'Dulces',
        emoji: '🍰',
        description: 'Postres y repostería casera'
      },
      bebidas: {
        name: 'Bebidas',
        emoji: '☕',
        description: 'Bebidas tradicionales y refrescantes'
      }
    }
    return categoryData[category] || null
  }

  getAllCategories() {
    return this.categories.map(cat => ({
      id: cat,
      ...this.getCategoryInfo(cat)
    }))
  }

  clearCache() {
    this.recipesCache = {}
  }
}

const recipeService = new RecipeService()
```

### Paso 4: Actualizar HTML

En `index.html`, agregar módulo:

```html
<script type="module">
  import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'
  window.supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
</script>
```

### Paso 5: Pruebas

```javascript
// En consola del navegador
const recipes = await recipeService.getRecipesByCategory('comidas')
console.log(recipes) // Debe mostrar datos de Supabase
```

---

## 🔥 Migración a Firebase

### Paso 1: Preparación en Firebase

1. **Crear proyecto en Firebase**
   - Accede a https://firebase.google.com/console
   - Crea nuevo proyecto
   - Habilita Firestore Database
   - Descarga credenciales

2. **Crear colección en Firestore**
   - Colección: `recipes`
   - Documentos con estructura:
     ```json
     {
       "id": "sopa-mani",
       "nombre": "Sopa de Maní",
       "categoria": "comidas",
       ...
     }
     ```

### Paso 2: Instalar Firebase SDK

```bash
npm install firebase
```

### Paso 3: Crear nuevo RecipeService

Reemplaza `js/RecipeService.js`:

```javascript
/**
 * RecipeService.js - Versión Firebase
 * Conecta a Firestore en Firebase
 */

import { initializeApp } from 'firebase/app'
import { 
  getFirestore, 
  collection, 
  query, 
  where, 
  getDocs,
  doc,
  getDoc
} from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto",
  storageBucket: "tu-proyecto.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
}

class RecipeService {
  constructor() {
    const app = initializeApp(firebaseConfig)
    this.db = getFirestore(app)
    this.categories = ['comidas', 'masas', 'dulces', 'bebidas']
    this.recipesCache = {}
  }

  async getRecipesByCategory(category) {
    if (!this.categories.includes(category)) {
      throw new Error(`Categoría no válida: ${category}`)
    }

    if (this.recipesCache[category]) {
      return this.recipesCache[category]
    }

    try {
      const q = query(
        collection(this.db, 'recipes'),
        where('categoria', '==', category)
      )
      const snapshot = await getDocs(q)
      const recipes = snapshot.docs.map(doc => doc.data())
      
      this.recipesCache[category] = recipes
      return recipes
    } catch (error) {
      console.error(`Error al obtener recetas de ${category}:`, error)
      return []
    }
  }

  async getRecipeById(recipeId) {
    try {
      const docRef = doc(this.db, 'recipes', recipeId)
      const docSnap = await getDoc(docRef)
      
      if (docSnap.exists()) {
        return docSnap.data()
      }
      return null
    } catch (error) {
      console.error(`Error al obtener receta ${recipeId}:`, error)
      return null
    }
  }

  async getAllRecipes() {
    try {
      const snapshot = await getDocs(collection(this.db, 'recipes'))
      return snapshot.docs.map(doc => doc.data())
    } catch (error) {
      console.error('Error al obtener todas las recetas:', error)
      return []
    }
  }

  async searchRecipes(searchTerm) {
    const term = searchTerm.toLowerCase().trim()
    if (!term) return []

    try {
      const allRecipes = await this.getAllRecipes()
      
      return allRecipes.filter(recipe => {
        const nameMatch = recipe.nombre.toLowerCase().includes(term)
        const categoryMatch = recipe.categoria.toLowerCase().includes(term)
        const ingredientsMatch = recipe.ingredientes.some(ing =>
          ing.toLowerCase().includes(term)
        )
        
        return nameMatch || categoryMatch || ingredientsMatch
      })
    } catch (error) {
      console.error('Error al buscar recetas:', error)
      return []
    }
  }

  async getFeaturedRecipes() {
    try {
      const q = query(
        collection(this.db, 'recipes'),
        where('destacada', '==', true)
      )
      const snapshot = await getDocs(q)
      return snapshot.docs.map(doc => doc.data())
    } catch (error) {
      console.error('Error al obtener recetas destacadas:', error)
      return []
    }
  }

  getCategoryInfo(category) {
    const categoryData = {
      comidas: {
        name: 'Comidas',
        emoji: '🍲',
        description: 'Platos principales y sopas tradicionales'
      },
      masas: {
        name: 'Masas',
        emoji: '🥐',
        description: 'Panes, empanadas y recetas con harina'
      },
      dulces: {
        name: 'Dulces',
        emoji: '🍰',
        description: 'Postres y repostería casera'
      },
      bebidas: {
        name: 'Bebidas',
        emoji: '☕',
        description: 'Bebidas tradicionales y refrescantes'
      }
    }
    return categoryData[category] || null
  }

  getAllCategories() {
    return this.categories.map(cat => ({
      id: cat,
      ...this.getCategoryInfo(cat)
    }))
  }

  clearCache() {
    this.recipesCache = {}
  }
}

const recipeService = new RecipeService()
```

### Paso 4: Actualizar HTML

En `index.html`, antes de app.js:

```html
<script src="https://www.gstatic.com/firebasejs/10.5.2/firebase-app.js"></script>
<script src="https://www.gstatic.com/firebasejs/10.5.2/firebase-firestore.js"></script>
```

### Paso 5: Seguridad en Firestore

En reglas de Firestore:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Solo lectura
    match /recipes/{document=**} {
      allow read: if true;
      allow write: if false;
    }
    
    // Favoritos del usuario (opcional)
    match /users/{userId}/favorites/{document=**} {
      allow read, write: if request.auth.uid == userId;
    }
  }
}
```

---

## 📊 Comparativa: JSON vs Supabase vs Firebase

| Característica | JSON Local | Supabase | Firebase |
|---|---|---|---|
| **Setup** | 0 min | 10 min | 10 min |
| **Costo** | Gratis | Gratis (tier) | Gratis (tier) |
| **Escalabilidad** | Limitada | Excelente | Excelente |
| **Búsqueda** | Simple | SQL avanzado | Básico |
| **Offline** | ✅ | ❌ | ❌ |
| **Tiempo carga** | Rápido | Medio | Medio |
| **Para production** | No | ✅ | ✅ |
| **Curva aprendizaje** | Plana | Media | Media |

---

## 🔐 Consideraciones de Seguridad

### JSON Local (Actual)
- ✅ Todos los datos en el cliente
- ✅ Ningún servidor comprometido
- ❌ No hay autenticación
- ❌ No hay privacidad

### Con Supabase/Firebase
- ✅ Datos en servidor seguro
- ✅ Autenticación opcional
- ✅ Reglas de acceso granulares
- ⚠️ Requiere HTTPS
- ⚠️ Rate limiting recomendado

---

## 🚦 Checklist de Migración

### Pre-migración
- [ ] Backup de datos JSON
- [ ] Plan de downtime (si es necesario)
- [ ] Credenciales de backend preparadas
- [ ] Tests manuales escritos

### Migración
- [ ] Crear cuenta en servicio (Supabase/Firebase)
- [ ] Crear tabla/colección
- [ ] Importar datos
- [ ] Actualizar RecipeService.js
- [ ] Actualizar HTML (imports/scripts)
- [ ] Instalar dependencias npm

### Post-migración
- [ ] Probar todas las funcionalidades
- [ ] Verificar búsqueda funciona
- [ ] Verificar audio funciona
- [ ] Verificar offline (si aplica)
- [ ] Testing en múltiples navegadores
- [ ] Monitoring y logs

---

## 🆘 Troubleshooting

### "Error: API Key not valid"
```javascript
// Verifica que las claves sean correctas
console.log('SUPABASE_URL:', SUPABASE_URL)
console.log('SUPABASE_ANON_KEY:', SUPABASE_ANON_KEY)
```

### "Recipes undefined"
- Verifica que la colección existe en la BDD
- Verifica los permisos de lectura

### "Búsqueda lenta"
- Crea índices en la BDD
- Implementa paginación
- Usa caché del cliente

### "Offline no funciona"
- Supabase/Firebase no soportan offline nativo
- Implementa Offline First con IndexedDB
- O mantén fallback a JSON local

---

## 📈 Roadmap Futuro

1. **Corto plazo** (1-2 meses)
   - Migración a Supabase
   - Agregar autenticación opcional
   - Admin panel para agregar recetas

2. **Mediano plazo** (3-6 meses)
   - Sincronización offline
   - Foto/video de recetas
   - Carrito de compras (ingredientes)

3. **Largo plazo** (6+ meses)
   - App móvil nativa
   - Integraciones (supermercados, etc)
   - Social (compartir recetas)

---

**Última actualización**: Junio 2024  
**Versión**: 1.0  
**Estado**: ✅ Listo para migración
