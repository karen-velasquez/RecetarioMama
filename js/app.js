/**
 * app.js
 * Lógica principal de la aplicación
 */

class App {
  constructor() {
    this.currentPage = 'home';
    this.currentCategory = null;
    this.currentRecipe = null;
    this.allRecipes = [];
    
    this.init();
  }

  /**
   * Inicializar la aplicación
   */
  async init() {
    log('Inicializando aplicación...');
    
    // Registrar service worker para PWA
    registerServiceWorker();
    
    // Cargar recetas
    this.allRecipes = await recipeService.getAllRecipes();
    
    // Configurar navegación
    this.setupNavigation();
    
    // Configurar búsqueda
    this.setupSearch();
    
    // Configurar eventos de favoritos
    this.setupFavoritesEvents();

    // Renderizar página inicial.
    // Soporta deep links: ?category=masas (accesos directos PWA / compartir)
    // y ?recipe=cunape para abrir una receta concreta.
    const categoryParam = getQueryParam('category');
    const recipeParam = getQueryParam('recipe');

    if (recipeParam) {
      await this.renderRecipe(recipeParam);
    } else if (categoryParam && recipeService.getCategoryInfo(categoryParam)) {
      await this.renderCategory(categoryParam);
    } else {
      await this.renderHome();
    }

    log('Aplicación iniciada correctamente');
  }

  /**
   * Configurar eventos de navegación
   */
  setupNavigation() {
    // Delegación global: un único listener gestiona TODOS los enlaces
    // [data-nav], incluidos los que se crean dinámicamente (breadcrumbs,
    // tarjetas de categoría, botones de acción). Así evitamos duplicar
    // listeners en cada render.
    document.addEventListener('click', (e) => {
      const navLink = e.target.closest('[data-nav]');
      if (!navLink) return;

      e.preventDefault();
      const target = navLink.dataset.nav;

      if (target === 'home') {
        this.renderHome();
      } else if (target.startsWith('category-')) {
        this.renderCategory(target.replace('category-', ''));
      }
      smoothScroll(document.body, 0);
    });
  }

  /**
   * Configurar búsqueda
   *
   * Usamos delegación de eventos en #main-content para que la búsqueda
   * siga funcionando aunque el input se vuelva a crear en cada render
   * (el input vive dentro del contenido dinámico, no en el HTML estático).
   */
  setupSearch() {
    const mainContent = document.getElementById('main-content');
    if (!mainContent) return;

    const debouncedSearch = debounce((value) => {
      this.performSearch(value);
    }, 300);

    mainContent.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'search-input') {
        debouncedSearch(e.target.value);
      }
    });
  }

  /**
   * Configurar eventos de favoritos
   */
  setupFavoritesEvents() {
    document.addEventListener('favorites:favoriteAdded', (e) => {
      this.updateFavoritesUI(e.detail);
    });

    document.addEventListener('favorites:favoriteRemoved', (e) => {
      this.updateFavoritesUI(e.detail);
    });
  }

  /**
   * Actualizar UI de favoritos
   * @param {string} recipeId - ID de la receta
   */
  updateFavoritesUI(recipeId) {
    const favoriteBtn = document.querySelector(`[data-favorite-btn="${recipeId}"]`);
    if (favoriteBtn) {
      const isFavorite = favoritesService.isFavorite(recipeId);
      if (isFavorite) {
        addClass(favoriteBtn, 'active');
      } else {
        removeClass(favoriteBtn, 'active');
      }
    }
  }

  /**
   * Renderizar página principal (Home)
   */
  async renderHome() {
    audioService.stop();
    const mainContent = document.getElementById('main-content');
    clearElement(mainContent);

    // Hero section
    const hero = createElementFromHTML(`
      <section class="hero">
        <h1 class="hero-title">Las Recetas de Mamá</h1>
        <p class="hero-subtitle">
          Un recetario digital con las recetas más queridas y tradicionales. 
          Platillos que llevan el amor y la tradición de nuestras madres y abuelas.
        </p>
      </section>
    `);
    mainContent.appendChild(hero);

    // Búsqueda
    const searchSection = this.createSearchSection();
    mainContent.appendChild(searchSection);

    // Recetas destacadas
    const featuredRecipes = await recipeService.getFeaturedRecipes();
    if (featuredRecipes.length > 0) {
      const featured = this.createFeaturedSection(featuredRecipes);
      mainContent.appendChild(featured);
    }

    // Recetas favoritas
    const favoriteIds = favoritesService.getAll();
    if (favoriteIds.length > 0) {
      const favoritesRecipes = this.allRecipes.filter(r => favoriteIds.includes(r.id));
      const favorites = this.createFavoritesSection(favoritesRecipes);
      mainContent.appendChild(favorites);
    }

    // Categorías
    const categoriesSection = await this.createCategoriesSection();
    mainContent.appendChild(categoriesSection);

    this.updateActiveNav('home');
  }

  /**
   * Renderizar página de categoría
   * @param {string} category - Categoría
   */
  async renderCategory(category) {
    audioService.stop();
    const mainContent = document.getElementById('main-content');
    clearElement(mainContent);

    const categoryInfo = recipeService.getCategoryInfo(category);
    if (!categoryInfo) {
      mainContent.innerHTML = '<div class="empty-state"><p>Categoría no encontrada</p></div>';
      return;
    }

    // Encabezado
    const header = createElementFromHTML(`
      <div class="recipe-header">
        <h1 class="recipe-title">${categoryInfo.emoji} ${categoryInfo.name}</h1>
        <p style="font-size: 20px; color: #666; margin: 0;">${categoryInfo.description}</p>
      </div>
    `);
    mainContent.appendChild(header);

    // Búsqueda en categoría
    const searchSection = this.createSearchSection();
    mainContent.appendChild(searchSection);

    // Recetas
    const recipes = await recipeService.getRecipesByCategory(category);
    if (recipes.length === 0) {
      const emptyState = createElementFromHTML(`
        <div class="empty-state">
          <div class="empty-state-icon">🔍</div>
          <h3 class="empty-state-title">No hay recetas</h3>
          <p class="empty-state-text">Todavía no hay recetas en esta categoría.</p>
        </div>
      `);
      mainContent.appendChild(emptyState);
    } else {
      const grid = this.createRecipesGrid(recipes);
      mainContent.appendChild(grid);
    }

    this.updateActiveNav(`category-${category}`);
  }

  /**
   * Renderizar página de receta individual
   * @param {string} recipeId - ID de la receta
   */
  async renderRecipe(recipeId) {
    audioService.stop();
    const recipe = await recipeService.getRecipeById(recipeId);
    if (!recipe) {
      const mainContent = document.getElementById('main-content');
      mainContent.innerHTML = '<div class="empty-state"><p>Receta no encontrada</p></div>';
      return;
    }

    const mainContent = document.getElementById('main-content');
    clearElement(mainContent);

    // Breadcrumb
    const breadcrumb = createElementFromHTML(`
      <nav class="breadcrumb" aria-label="Ruta de navegación">
        <a href="#" data-nav="home">Inicio</a>
        <span class="breadcrumb-separator">›</span>
        <a href="#" data-nav="category-${recipe.categoria}">${formatCategory(recipe.categoria)}</a>
        <span class="breadcrumb-separator">›</span>
        <span>${recipe.nombre}</span>
      </nav>
    `);
    mainContent.appendChild(breadcrumb);

    // Encabezado
    const header = createElementFromHTML(`
      <div class="recipe-header">
        <div style="display: flex; justify-content: space-between; align-items: start; gap: 20px; flex-wrap: wrap;">
          <div style="flex: 1; min-width: 200px;">
            <h1 class="recipe-title">${escapeHTML(recipe.nombre)}</h1>
            ${recipe.notasFamiliares ? `<p style="font-size: 20px; color: #666; font-style: italic; margin: 0;">"${escapeHTML(recipe.notasFamiliares)}"</p>` : ''}
          </div>
          <button class="favorite-btn" data-favorite-btn="${recipe.id}" title="Agregar a favoritos" aria-label="Agregar a favoritos">
            ${favoritesService.isFavorite(recipe.id) ? '❤️' : '🤍'}
          </button>
        </div>
      </div>
    `);
    mainContent.appendChild(header);

    // Audio controles
    if (audioService.isSupported()) {
      const audioControls = this.createAudioControls(recipe);
      mainContent.appendChild(audioControls);
    }

    // Metadata
    const metadata = createElementFromHTML(`
      <div class="recipe-meta">
        <div class="recipe-meta-item">
          <span class="recipe-meta-icon">⏱️</span>
          <div class="recipe-meta-content">
            <span class="recipe-meta-label">Tiempo</span>
            <span class="recipe-meta-value">${recipe.tiempo}</span>
          </div>
        </div>
        <div class="recipe-meta-item">
          <span class="recipe-meta-icon">📊</span>
          <div class="recipe-meta-content">
            <span class="recipe-meta-label">Dificultad</span>
            <span class="recipe-meta-value">${recipe.dificultad}</span>
          </div>
        </div>
        <div class="recipe-meta-item">
          <span class="recipe-meta-icon">🍽️</span>
          <div class="recipe-meta-content">
            <span class="recipe-meta-label">Porciones</span>
            <span class="recipe-meta-value">${recipe.porciones}</span>
          </div>
        </div>
        <div class="recipe-meta-item">
          <span class="recipe-meta-icon">🏷️</span>
          <div class="recipe-meta-content">
            <span class="recipe-meta-label">Categoría</span>
            <span class="recipe-meta-value">${formatCategory(recipe.categoria)}</span>
          </div>
        </div>
      </div>
    `);
    mainContent.appendChild(metadata);

    // Ingredientes
    const ingredientsSection = createElementFromHTML(`
      <section class="recipe-section">
        <h2 class="recipe-section-title">🥘 Ingredientes</h2>
        <ul class="recipe-list">
          ${recipe.ingredientes.map(ing => `<li>${escapeHTML(ing)}</li>`).join('')}
        </ul>
      </section>
    `);
    mainContent.appendChild(ingredientsSection);

    // Preparación
    const preparationSection = createElementFromHTML(`
      <section class="recipe-section">
        <h2 class="recipe-section-title">👨‍🍳 Preparación</h2>
        <ol class="recipe-steps">
          ${recipe.preparacion.map(paso => `<li>${escapeHTML(paso)}</li>`).join('')}
        </ol>
      </section>
    `);
    mainContent.appendChild(preparationSection);

    // Consejos
    if (recipe.consejos && recipe.consejos.length > 0) {
      const tipsSection = createElementFromHTML(`
        <section class="recipe-section">
          <h2 class="recipe-section-title">💡 Consejos</h2>
          <ul class="recipe-list">
            ${recipe.consejos.map(tip => `<li>${escapeHTML(tip)}</li>`).join('')}
          </ul>
        </section>
      `);
      mainContent.appendChild(tipsSection);
    }

    // Acciones
    const actions = createElementFromHTML(`
      <div style="display: flex; gap: 16px; flex-wrap: wrap; margin-top: 32px;">
        <button class="btn btn-primary" data-nav="category-${recipe.categoria}">Volver a ${formatCategory(recipe.categoria)}</button>
        <button class="btn btn-secondary" data-nav="home">Ir al inicio</button>
      </div>
    `);
    mainContent.appendChild(actions);

    // Event listeners
    const favoriteBtn = mainContent.querySelector(`[data-favorite-btn]`);
    if (favoriteBtn) {
      favoriteBtn.addEventListener('click', () => {
        favoritesService.toggle(recipe.id);
      });
    }

    smoothScroll(document.body, 0);
  }

  /**
   * Crear sección de búsqueda
   * @returns {HTMLElement}
   */
  createSearchSection() {
    const fragment = document.createDocumentFragment();

    const section = createElementFromHTML(`
      <section class="search-section">
        <div class="search-container">
          <span class="search-icon" aria-hidden="true">🔍</span>
          <input
            type="search"
            id="search-input"
            class="search-input"
            placeholder="Buscar por nombre, ingrediente o categoría..."
            aria-label="Buscar recetas"
            autocomplete="off"
          >
        </div>
      </section>
    `);

    // Contenedor donde se inyectan los resultados sin destruir el input.
    const results = createElementFromHTML(`<div id="search-results" aria-live="polite"></div>`);

    fragment.appendChild(section);
    fragment.appendChild(results);
    return fragment;
  }

  /**
   * Crear sección de recetas destacadas
   * @param {Array} recipes - Recetas destacadas
   * @returns {HTMLElement}
   */
  createFeaturedSection(recipes) {
    const section = document.createElement('section');
    section.className = 'featured-section';
    
    const title = createElementFromHTML(`
      <h2 class="featured-title">⭐ Recetas Destacadas</h2>
    `);
    section.appendChild(title);

    const grid = this.createRecipesGrid(recipes);
    section.appendChild(grid);

    return section;
  }

  /**
   * Crear sección de favoritos
   * @param {Array} recipes - Recetas favoritas
   * @returns {HTMLElement}
   */
  createFavoritesSection(recipes) {
    const section = document.createElement('section');
    section.className = 'featured-section';
    
    const title = createElementFromHTML(`
      <h2 class="featured-title">❤️ Mis Favoritos (${recipes.length})</h2>
    `);
    section.appendChild(title);

    const grid = this.createRecipesGrid(recipes);
    section.appendChild(grid);

    return section;
  }

  /**
   * Crear sección de categorías
   * @returns {HTMLElement}
   */
  async createCategoriesSection() {
    const section = document.createElement('section');
    section.className = 'featured-section';
    
    const title = createElementFromHTML(`
      <h2 class="featured-title">🍳 Categorías</h2>
    `);
    section.appendChild(title);

    const grid = document.createElement('div');
    grid.className = 'grid grid-2';

    const categories = recipeService.getAllCategories();
    for (const category of categories) {
      const recipes = await recipeService.getRecipesByCategory(category.id);
      const card = createElementFromHTML(`
        <a href="#" data-nav="category-${category.id}" class="card category-card ${category.id}" style="text-decoration: none; color: inherit;">
          <div class="category-card-content">
            <h3 class="category-card-title">${category.emoji} ${category.name}</h3>
            <p class="category-card-count">${recipes.length} receta${recipes.length !== 1 ? 's' : ''}</p>
          </div>
        </a>
      `);
      grid.appendChild(card);
    }

    section.appendChild(grid);
    return section;
  }

  /**
   * Crear grid de recetas
   * @param {Array} recipes - Recetas
   * @returns {HTMLElement}
   */
  createRecipesGrid(recipes) {
    const grid = document.createElement('div');
    grid.className = 'grid grid-3';

    recipes.forEach(recipe => {
      const isFavorite = favoritesService.isFavorite(recipe.id);
      const card = createElementFromHTML(`
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${escapeHTML(recipe.nombre)}</h3>
            <p class="card-subtitle">${formatCategory(recipe.categoria)}</p>
          </div>
          <div class="card-meta">
            <div class="card-meta-item">
              <span>⏱️</span>
              <span>${recipe.tiempo}</span>
            </div>
            <div class="card-meta-item">
              <span>📊</span>
              <span>${recipe.dificultad}</span>
            </div>
            <div class="card-meta-item">
              <span>🍽️</span>
              <span>${recipe.porciones} porciones</span>
            </div>
          </div>
          <div class="card-body">
            <p class="card-description">
              ${recipe.ingredientes.length} ingredientes
            </p>
          </div>
          <div class="card-footer">
            <button class="btn btn-primary" data-recipe-id="${recipe.id}" style="flex: 1;">Ver Receta</button>
            <button class="favorite-btn ${isFavorite ? 'active' : ''}" data-favorite-btn="${recipe.id}" title="Agregar a favoritos" aria-label="Agregar a favoritos">
              ${isFavorite ? '❤️' : '🤍'}
            </button>
          </div>
        </div>
      `);

      // Event listener para ver receta
      const viewBtn = card.querySelector('[data-recipe-id]');
      viewBtn.addEventListener('click', () => {
        this.renderRecipe(recipe.id);
        smoothScroll(document.body, 0);
      });

      // Event listener para favoritos
      const favoriteBtn = card.querySelector('[data-favorite-btn]');
      favoriteBtn.addEventListener('click', (e) => {
        e.preventDefault();
        favoritesService.toggle(recipe.id);
      });

      grid.appendChild(card);
    });

    return grid;
  }

  /**
   * Crear controles de audio
   * @param {Object} recipe - Receta
   * @returns {HTMLElement}
   */
  createAudioControls(recipe) {
    const container = document.createElement('div');
    container.className = 'audio-controls';

    const playBtn = createElementFromHTML(`
      <button class="audio-button" id="audio-play" title="Escuchar receta">
        🔊 Escuchar Receta
      </button>
    `);

    const pauseBtn = createElementFromHTML(`
      <button class="audio-button" id="audio-pause" style="display: none;" title="Pausar lectura">
        ⏸ Pausar
      </button>
    `);

    const resumeBtn = createElementFromHTML(`
      <button class="audio-button" id="audio-resume" style="display: none;" title="Continuar lectura">
        ▶ Continuar
      </button>
    `);

    const stopBtn = createElementFromHTML(`
      <button class="audio-button" id="audio-stop" style="display: none;" title="Detener lectura">
        ■ Detener
      </button>
    `);

    const speedControl = createElementFromHTML(`
      <div class="audio-speed-control">
        <label class="audio-speed-label" for="audio-speed">Velocidad:</label>
        <select id="audio-speed" class="audio-speed-select">
          <option value="0.75">Lenta (0.75x)</option>
          <option value="1" selected>Normal (1x)</option>
          <option value="1.25">Rápida (1.25x)</option>
          <option value="1.5">Más Rápida (1.5x)</option>
        </select>
      </div>
    `);

    container.appendChild(playBtn);
    container.appendChild(pauseBtn);
    container.appendChild(resumeBtn);
    container.appendChild(stopBtn);
    container.appendChild(speedControl);

    // Event listeners
    playBtn.addEventListener('click', () => {
      audioService.playRecipe(recipe, 
        () => {
          playBtn.style.display = 'none';
          pauseBtn.style.display = 'inline-flex';
          stopBtn.style.display = 'inline-flex';
        },
        () => {
          playBtn.style.display = 'inline-flex';
          pauseBtn.style.display = 'none';
          resumeBtn.style.display = 'none';
          stopBtn.style.display = 'none';
        }
      );
    });

    pauseBtn.addEventListener('click', () => {
      audioService.pause();
      pauseBtn.style.display = 'none';
      resumeBtn.style.display = 'inline-flex';
    });

    resumeBtn.addEventListener('click', () => {
      audioService.resume();
      resumeBtn.style.display = 'none';
      pauseBtn.style.display = 'inline-flex';
    });

    stopBtn.addEventListener('click', () => {
      audioService.stop();
      playBtn.style.display = 'inline-flex';
      pauseBtn.style.display = 'none';
      resumeBtn.style.display = 'none';
      stopBtn.style.display = 'none';
    });

    const speedSelect = container.querySelector('#audio-speed');
    speedSelect.addEventListener('change', (e) => {
      audioService.setRate(parseFloat(e.target.value));
    });

    return container;
  }

  /**
   * Realizar búsqueda
   *
   * Renderiza los resultados en un contenedor dedicado (#search-results)
   * SIN destruir el input de búsqueda, de modo que el foco y el texto
   * escrito se conservan mientras la persona sigue escribiendo.
   * @param {string} searchTerm - Término de búsqueda
   */
  async performSearch(searchTerm) {
    const resultsContainer = document.getElementById('search-results');
    if (!resultsContainer) return;

    // Sin término: volver a mostrar el contenido normal de la página.
    if (!searchTerm.trim()) {
      clearElement(resultsContainer);
      resultsContainer.classList.remove('is-active');
      this.showPageContent(true);
      return;
    }

    // Ocultar el contenido de la página mientras se muestran resultados.
    this.showPageContent(false);

    const results = await recipeService.searchRecipes(searchTerm);
    clearElement(resultsContainer);
    resultsContainer.classList.add('is-active');

    const header = createElementFromHTML(`
      <div class="search-results-header">
        <h2 class="featured-title">🔍 Resultados de búsqueda</h2>
        <p class="search-results-count">Se encontraron ${results.length} receta${results.length !== 1 ? 's' : ''} para “${escapeHTML(searchTerm.trim())}”</p>
      </div>
    `);
    resultsContainer.appendChild(header);

    if (results.length === 0) {
      const emptyState = createElementFromHTML(`
        <div class="empty-state">
          <div class="empty-state-icon">🔍</div>
          <h3 class="empty-state-title">No hay resultados</h3>
          <p class="empty-state-text">No encontramos recetas que coincidan con tu búsqueda. Intenta con otros términos.</p>
        </div>
      `);
      resultsContainer.appendChild(emptyState);
    } else {
      const grid = this.createRecipesGrid(results);
      resultsContainer.appendChild(grid);
    }
  }

  /**
   * Mostrar u ocultar el contenido de la página (todo lo que no sea
   * la sección de búsqueda ni el contenedor de resultados).
   * @param {boolean} show - true para mostrar, false para ocultar
   */
  showPageContent(show) {
    const mainContent = document.getElementById('main-content');
    if (!mainContent) return;
    Array.from(mainContent.children).forEach(child => {
      if (child.classList.contains('search-section') ||
          child.id === 'search-results') {
        return;
      }
      child.style.display = show ? '' : 'none';
    });
  }

  /**
   * Actualizar navegación activa
   * @param {string} active - Elemento activo
   */
  updateActiveNav(active) {
    document.querySelectorAll('[data-nav]').forEach(link => {
      removeClass(link, 'active');
    });

    const activeLink = document.querySelector(`[data-nav="${active}"]`);
    if (activeLink) {
      addClass(activeLink, 'active');
    }
  }
}

// Inicializar la aplicación cuando el DOM está listo
onReady(() => {
  window.app = new App();
});
