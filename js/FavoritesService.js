/**
 * FavoritesService.js
 * Gestión de recetas favoritas usando localStorage
 */

class FavoritesService {
  constructor() {
    this.storageKey = 'mama_favoritos';
    this.favorites = this.load();
  }

  /**
   * Cargar favoritos desde localStorage
   * @returns {Set}
   */
  load() {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? new Set(JSON.parse(stored)) : new Set();
  }

  /**
   * Guardar favoritos en localStorage
   */
  save() {
    localStorage.setItem(this.storageKey, JSON.stringify(Array.from(this.favorites)));
  }

  /**
   * Agregar receta a favoritos
   * @param {string} recipeId - ID de la receta
   */
  add(recipeId) {
    this.favorites.add(recipeId);
    this.save();
    this.dispatchEvent('favoriteAdded', recipeId);
  }

  /**
   * Remover receta de favoritos
   * @param {string} recipeId - ID de la receta
   */
  remove(recipeId) {
    this.favorites.delete(recipeId);
    this.save();
    this.dispatchEvent('favoriteRemoved', recipeId);
  }

  /**
   * Alternar favorito
   * @param {string} recipeId - ID de la receta
   */
  toggle(recipeId) {
    if (this.isFavorite(recipeId)) {
      this.remove(recipeId);
      return false;
    } else {
      this.add(recipeId);
      return true;
    }
  }

  /**
   * Verificar si una receta es favorita
   * @param {string} recipeId - ID de la receta
   * @returns {boolean}
   */
  isFavorite(recipeId) {
    return this.favorites.has(recipeId);
  }

  /**
   * Obtener todos los IDs de favoritos
   * @returns {Array}
   */
  getAll() {
    return Array.from(this.favorites);
  }

  /**
   * Obtener cantidad de favoritos
   * @returns {number}
   */
  getCount() {
    return this.favorites.size;
  }

  /**
   * Limpiar todos los favoritos
   */
  clear() {
    this.favorites.clear();
    this.save();
    this.dispatchEvent('favoritesCleared');
  }

  /**
   * Disparar evento personalizado
   * @param {string} eventName - Nombre del evento
   * @param {*} detail - Detalles del evento
   */
  dispatchEvent(eventName, detail = null) {
    const event = new CustomEvent(`favorites:${eventName}`, {
      detail: detail
    });
    document.dispatchEvent(event);
  }
}

// Crear instancia global
const favoritesService = new FavoritesService();
