/**
 * RecipeService.js
 * Capa de datos desacoplada para recetas
 * 
 * Arquitectura preparada para migración futura a Supabase/Firebase:
 * - Cambiar este archivo para conectar a una API
 * - El resto de la app no necesitará cambios
 * 
 * MIGRACIÓN FUTURA:
 * Reemplazar los fetch() de archivos JSON con llamadas a:
 * - Supabase: const data = await supabase.from('recipes').select()
 * - Firebase: const data = await db.collection('recipes').get()
 * - REST API: const data = await fetch('/api/recipes')
 */

class RecipeService {
  constructor() {
    this.baseUrl = './data';
    this.categories = ['comidas', 'masas', 'dulces', 'bebidas'];
    this.recipesCache = {};
  }

  /**
   * Obtener todas las recetas de una categoría
   * @param {string} category - Categoría de recetas
   * @returns {Promise<Array>}
   */
  async getRecipesByCategory(category) {
    if (!this.categories.includes(category)) {
      throw new Error(`Categoría no válida: ${category}`);
    }

    // Retornar desde caché si existe
    if (this.recipesCache[category]) {
      return this.recipesCache[category];
    }

    try {
      const response = await fetch(`${this.baseUrl}/${category}.json`);
      if (!response.ok) {
        throw new Error(`Error al cargar ${category}.json`);
      }
      const data = await response.json();
      const recipes = data[category] || [];
      
      // Guardar en caché
      this.recipesCache[category] = recipes;
      return recipes;
    } catch (error) {
      console.error(`Error al obtener recetas de ${category}:`, error);
      return [];
    }
  }

  /**
   * Obtener una receta específica por ID
   * @param {string} recipeId - ID de la receta
   * @returns {Promise<Object|null>}
   */
  async getRecipeById(recipeId) {
    // Buscar en todas las categorías
    for (const category of this.categories) {
      const recipes = await this.getRecipesByCategory(category);
      const recipe = recipes.find(r => r.id === recipeId);
      if (recipe) {
        return recipe;
      }
    }
    return null;
  }

  /**
   * Obtener todas las recetas de todas las categorías
   * @returns {Promise<Array>}
   */
  async getAllRecipes() {
    const allRecipes = [];
    for (const category of this.categories) {
      const recipes = await this.getRecipesByCategory(category);
      allRecipes.push(...recipes);
    }
    return allRecipes;
  }

  /**
   * Buscar recetas por término
   * Busca en nombre, categoría e ingredientes
   * @param {string} searchTerm - Término de búsqueda
   * @returns {Promise<Array>}
   */
  async searchRecipes(searchTerm) {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return [];

    const allRecipes = await this.getAllRecipes();
    
    return allRecipes.filter(recipe => {
      const nameMatch = recipe.nombre.toLowerCase().includes(term);
      const categoryMatch = recipe.categoria.toLowerCase().includes(term);
      const ingredientsMatch = recipe.ingredientes.some(ing => 
        ing.toLowerCase().includes(term)
      );
      
      return nameMatch || categoryMatch || ingredientsMatch;
    });
  }

  /**
   * Obtener recetas destacadas
   * @returns {Promise<Array>}
   */
  async getFeaturedRecipes() {
    const allRecipes = await this.getAllRecipes();
    return allRecipes.filter(recipe => recipe.destacada === true);
  }

  /**
   * Obtener información de una categoría
   * @param {string} category - Categoría
   * @returns {Object}
   */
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
    };
    
    return categoryData[category] || null;
  }

  /**
   * Obtener todas las categorías con información
   * @returns {Array}
   */
  getAllCategories() {
    return this.categories.map(cat => ({
      id: cat,
      ...this.getCategoryInfo(cat)
    }));
  }

  /**
   * Limpiar caché
   */
  clearCache() {
    this.recipesCache = {};
  }
}

// Crear instancia global
const recipeService = new RecipeService();
