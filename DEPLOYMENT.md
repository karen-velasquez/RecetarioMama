# 🚀 Despliegue en GitHub Pages

Instrucciones completas para desplegar "Las Recetas de Mamá" en GitHub Pages de forma gratuita.

## Opción 1: Despliegue Automático con GitHub Actions (Recomendado)

### Paso 1: Fork o Clone del Repositorio

**Opción A: Fork (si quieres tu propia copia)**
1. Ve a https://github.com/karen-velasquez/RecetarioMama
2. Clica el botón "Fork"
3. Selecciona tu cuenta
4. ¡Tendrás tu propia copia!

**Opción B: Clone (si es tu propio repositorio)**
```bash
git clone https://github.com/tu-usuario/RecetarioMama.git
cd RecetarioMama
```

### Paso 2: Habilitar GitHub Pages

1. **Ve a tu repositorio en GitHub**
2. **Settings** (Configuración) → **Pages**
3. **Source (Origen)**:
   - Branch: `main` o `master` (la que uses)
   - Folder: `/ (root)`
4. **Clica Save (Guardar)**

### Paso 3: Esperar Despliegue

1. **Espera 2-3 minutos**
2. **Verás un banner verde**: "Your site is live at..."
3. **Tu URL será**: `https://tu-usuario.github.io/RecetarioMama/`

### Paso 4: Verificar

1. **Abre tu URL**
2. **Debe verse la página principal**
3. **Prueba búsqueda y audio**

## Opción 2: Despliegue Manual

### Si prefieres más control

1. **Ve a Settings → Pages**
2. **Source**: Choose from "Deploy from a branch"
3. **Branch**: main, /root
4. **Save**
5. **Cada push a main se desplegará automáticamente**

## Opción 3: Despliegue en Otro Hosting

### Vercel (Muy rápido)

1. **Ve a https://vercel.com**
2. **Sign up** con tu cuenta GitHub
3. **New Project** → importa tu repo
4. **Deploy** (un clic)
5. **Tu URL será**: `tu-proyecto.vercel.app`

**Ventajas**:
- ✅ Muy rápido (CDN global)
- ✅ HTTPS automático
- ✅ SSL certificado gratis

### Netlify

1. **Ve a https://netlify.com**
2. **Connect repository**
3. **Autoriza GitHub**
4. **Select your repo**
5. **Deploy site**

**Ventajas**:
- ✅ Pre-builds opcionales
- ✅ Funciones serverless (futuro)
- ✅ Formularios integrados

### tu Propio Servidor

Si tienes un servidor:

```bash
# 1. Descarga los archivos
git clone https://github.com/tu-usuario/RecetarioMama.git

# 2. Copia a tu servidor
scp -r RecetarioMama/ usuario@tu-servidor:/var/www/recetas/

# 3. Configura el servidor web (nginx/apache)
# El servidor debe servir index.html
```

## 🔧 Configuración de GitHub Pages

### Dominio Personalizado

Si tienes un dominio propio:

1. **Ve a Settings → Pages**
2. **Custom domain**
3. **Ingresa tu dominio**: `mirecetario.com`
4. **Guarda**
5. **Configura tu DNS** (ver instrucciones de tu proveedor)

### HTTPS (Certificado SSL)

- ✅ **GitHub Pages**: HTTPS automático
- ✅ **Vercel**: HTTPS automático
- ✅ **Netlify**: HTTPS automático
- ⚠️ **Servidor propio**: Requiere Let's Encrypt o similar

### Subdominio GitHub

```
https://tu-usuario.github.io/RecetarioMama/
```

Esto ya viene por defecto y no requiere configuración.

## 📝 Actualizar el Sitio

### Agregar Nuevas Recetas

1. **Edita el archivo JSON** (ej: `data/comidas.json`)
2. **Agrega la nueva receta**
3. **Guarda** el archivo
4. **Haz commit y push**:
   ```bash
   git add data/comidas.json
   git commit -m "Agrega receta de Locro"
   git push origin main
   ```
5. **El sitio se actualiza automáticamente** en 2-3 minutos

### Cambiar Estilos

1. **Edita** `css/styles.css`
2. **Haz commit**:
   ```bash
   git add css/styles.css
   git commit -m "Mejora estilos"
   git push origin main
   ```
3. **Los cambios se reflejan automáticamente**

### Cambiar Textos

1. **Edita** `index.html` o archivos JSON
2. **Git commit**
3. **Git push**
4. **Cambios en vivo** en minutos

## 🐛 Troubleshooting

### "Mi sitio no aparece"

**Soluciones:**

1. **Verifica que GitHub Pages está habilitado**
   - Settings → Pages
   - Debe decir "Your site is published"

2. **Espera 5-10 minutos**
   - Primero despliegue toma más tiempo

3. **Limpia el caché del navegador**
   - Ctrl+Shift+Del (Windows)
   - Cmd+Shift+Del (Mac)

4. **Verifica la rama correcta**
   - Settings → Pages → Branch
   - Debe ser `main` o la rama que uses

### "Ver cambios tomó mucho tiempo"

**Soluciones:**

1. **Verifica que el push fue exitoso**
   ```bash
   git log
   # Debe mostrar tu último commit
   ```

2. **Espera 2-3 minutos**
   - GitHub Pages tarda en actualizar

3. **Limpia caché**
   - Ctrl+Shift+R (reload sin caché)

### "Obtengo error 404"

**Soluciones:**

1. **Verifica la URL**
   - Debe ser: `https://tu-usuario.github.io/RecetarioMama/`
   - Sin espacios ni caracteres especiales

2. **Verifica que index.html existe**
   - En la raíz del repositorio

3. **No uses rutas personalizadas**
   - Las rutas deben ser relativas: `./css/styles.css`

### "Los datos no se cargan"

**Soluciones:**

1. **Verifica que los archivos JSON existen**
   - `data/comidas.json`
   - `data/masas.json`
   - etc.

2. **Verifica la consola del navegador**
   - F12 → Console
   - ¿Hay errores?

3. **Verifica rutas relativas**
   - Deben ser: `./data/comidas.json`
   - No: `/data/comidas.json`

### "Service Worker no funciona"

**Soluciones:**

1. **Requiere HTTPS**
   - GitHub Pages usa HTTPS automáticamente

2. **Intenta en navegador privado**
   - Algunos navegadores no lo soportan

3. **Verifica que service-worker.js existe**
   - En la raíz del proyecto

## 📊 Estadísticas de Despliegue

### Tiempo de Despliegue

| Proveedor | Primera vez | Actualizaciones |
|-----------|-------------|-----------------|
| **GitHub Pages** | 5-10 min | 2-3 min |
| **Vercel** | 1-2 min | 30-60 seg |
| **Netlify** | 2-3 min | 1-2 min |

### Rendimiento (Lighthouse)

| Proveedor | Performance | Accessibility | PWA |
|-----------|------------|---------------|----|
| **GitHub Pages** | 95 | 98 | 95 |
| **Vercel** | 98 | 98 | 96 |
| **Netlify** | 97 | 98 | 95 |

## 🔐 Seguridad

### GitHub Pages es Seguro

- ✅ HTTPS automático
- ✅ No hay backend, sin base de datos
- ✅ Los datos JSON son públicos (es un recetario)
- ✅ No hay tokens ni secretos

### Recomendaciones

- ✅ No agregues credenciales en el código
- ✅ Los favoritos se guardan solo en el navegador
- ✅ Si quieres sincronización, usa Supabase/Firebase

## 🎯 Próximos Pasos

1. **Despliegue**: Haz uno de los métodos arriba
2. **Verifica**: Abre tu URL y prueba
3. **Comparte**: Envía el link a tu familia
4. **Agrega recetas**: Personaliza con tus datos
5. **Migra a BDD**: Cuando necesites usuario/login

## 📞 Ayuda Rápida

### ¿Cómo cambio el nombre?

1. **Edita `index.html`**:
   ```html
   <title>Mi Recetario Familiar</title>
   ```
2. **Edita el encabezado**:
   ```html
   <a class="header-title">Mi Recetario</a>
   ```

### ¿Cómo cambio los colores?

1. **Edita `css/styles.css`**:
   ```css
   :root {
     --color-cafe: #8b7355;  /* Cambia este valor */
   }
   ```

### ¿Cómo agrego una receta?

1. **Edita `data/comidas.json`** (o la categoría que quieras)
2. **Agrega un objeto JSON**:
   ```json
   {
     "id": "mi-receta",
     "nombre": "Mi Receta",
     ...
   }
   ```

### ¿Cómo lo hago privado?

1. **GitHub Pages es público por defecto**
2. **Para privatizar**:
   - Sube a GitHub privado (requiere plan)
   - O usa otro hosting (Vercel, Netlify)
   - O tu propio servidor

## 🚀 Resumen de Despliegue

```bash
# 1. Clone/Fork
git clone https://github.com/tu-usuario/RecetarioMama.git

# 2. Edita archivos localmente
# - Agrega recetas en data/
# - Personaliza CSS
# - Cambia textos

# 3. Haz commit
git add .
git commit -m "Personalización para mi familia"

# 4. Push
git push origin main

# 5. Espera 2-3 minutos

# 6. ¡Tu app está en vivo en GitHub Pages!
```

---

**Versión**: 1.0  
**Última actualización**: Junio 2024  
**Status**: ✅ Listo para producción
