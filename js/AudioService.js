/**
 * AudioService.js
 * Servicio de audio para recetas
 * Soporta:
 * - Web Speech API (síntesis de voz)
 * - Archivos de audio MP3 locales (para futura expansión)
 */

class AudioService {
  constructor() {
    this.synth = window.speechSynthesis;
    this.currentUtterance = null;
    this.isPaused = false;
    this.textQueue = [];
    this.currentRate = 1;

    // Carpeta donde se ubicarán los audios reales (mp3).
    this.audioBaseUrl = './audio';
    // Elemento <audio> activo cuando se reproduce un mp3 real.
    this.currentAudio = null;

    // Buscar voces españolas
    this.voices = [];
    this.loadVoices();

    // Event listener para cuando cambian las voces disponibles
    if (this.synth) {
      this.synth.onvoiceschanged = () => this.loadVoices();
    }
  }

  /**
   * Cargar voces disponibles
   */
  loadVoices() {
    if (!this.synth) return;
    this.voices = this.synth.getVoices();
  }

  /**
   * Obtener voz española si está disponible
   * @returns {Object}
   */
  getSpanishVoice() {
    // Buscar voz española
    const spanishVoice = this.voices.find(voice => 
      voice.lang.startsWith('es') || voice.lang.startsWith('es-ES')
    );
    
    // Si no hay voz española, usar la primera disponible
    return spanishVoice || this.voices[0] || null;
  }

  /**
   * Convertir receta a texto para lectura
   * @param {Object} recipe - Objeto receta
   * @returns {string}
   */
  recipeToText(recipe) {
    let text = `${recipe.nombre}. `;
    text += `Categoría: ${recipe.categoria}. `;
    text += `Tiempo de preparación: ${recipe.tiempo}. `;
    text += `Dificultad: ${recipe.dificultad}. `;
    text += `Porciones: ${recipe.porciones}. `;
    text += '\n\nIngredientes:\n';
    
    recipe.ingredientes.forEach((ing, index) => {
      text += `${index + 1}. ${ing}. `;
    });
    
    text += '\n\nPreparación:\n';
    recipe.preparacion.forEach((paso, index) => {
      text += `Paso ${index + 1}. ${paso}. `;
    });
    
    return text;
  }

  /**
   * Reproducir receta.
   *
   * Si la receta tiene un archivo de audio real asociado (campo `audioFile`),
   * se reproduce ese mp3. Si no existe, se usa SpeechSynthesis como respaldo.
   * Si el mp3 está declarado pero no se puede cargar, también cae a SpeechSynthesis.
   *
   * @param {Object} recipe - Objeto receta
   * @param {Function} onStart - Callback cuando inicia
   * @param {Function} onEnd - Callback cuando termina
   */
  playRecipe(recipe, onStart = null, onEnd = null) {
    // Detener cualquier reproducción previa (voz o mp3).
    this.stop();

    if (recipe.audioFile) {
      this.playAudioFile(
        `${this.audioBaseUrl}/${recipe.audioFile}`,
        onStart,
        onEnd,
        // Respaldo: si el mp3 falla, leer con voz sintética.
        () => this.speakRecipe(recipe, onStart, onEnd)
      );
      return;
    }

    this.speakRecipe(recipe, onStart, onEnd);
  }

  /**
   * Leer la receta con SpeechSynthesis (voz sintética).
   * @param {Object} recipe - Objeto receta
   * @param {Function} onStart - Callback cuando inicia
   * @param {Function} onEnd - Callback cuando termina
   */
  speakRecipe(recipe, onStart = null, onEnd = null) {
    if (!this.synth) {
      if (onEnd) onEnd();
      return;
    }

    // Detener cualquier reproducción actual
    if (this.synth.speaking) {
      this.synth.cancel();
    }

    const text = this.recipeToText(recipe);
    const voice = this.getSpanishVoice();

    this.currentUtterance = new SpeechSynthesisUtterance(text);
    this.currentUtterance.rate = this.currentRate;
    this.currentUtterance.pitch = 1;
    this.currentUtterance.volume = 1;
    
    if (voice) {
      this.currentUtterance.voice = voice;
    }

    this.currentUtterance.onstart = () => {
      this.isPaused = false;
      if (onStart) onStart();
    };

    this.currentUtterance.onend = () => {
      this.isPaused = false;
      if (onEnd) onEnd();
      this.currentUtterance = null;
    };

    this.currentUtterance.onerror = (event) => {
      console.error('Error en síntesis de voz:', event.error);
      if (onEnd) onEnd();
    };

    this.synth.speak(this.currentUtterance);
  }

  /**
   * Pausar reproducción (voz sintética o mp3).
   */
  pause() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.isPaused = true;
      return;
    }
    if (this.synth && this.synth.speaking && !this.isPaused) {
      this.synth.pause();
      this.isPaused = true;
    }
  }

  /**
   * Reanudar reproducción (voz sintética o mp3).
   */
  resume() {
    if (this.currentAudio) {
      this.currentAudio.play();
      this.isPaused = false;
      return;
    }
    if (this.synth && this.isPaused) {
      this.synth.resume();
      this.isPaused = false;
    }
  }

  /**
   * Detener reproducción (voz sintética o mp3).
   */
  stop() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if (this.synth) {
      this.synth.cancel();
    }
    this.isPaused = false;
    this.currentUtterance = null;
  }

  /**
   * Cambiar velocidad de lectura.
   *
   * Para la voz sintética se reinicia la locución, ya que la Web Speech API
   * ignora el cambio de `rate` sobre una locución en curso.
   * @param {number} rate - Velocidad (0.5 - 2)
   */
  setRate(rate) {
    this.currentRate = Math.max(0.5, Math.min(2, rate));

    // Ajuste inmediato para mp3 reales.
    if (this.currentAudio) {
      this.currentAudio.playbackRate = this.currentRate;
      return;
    }

    // Para voz sintética, reiniciar desde el principio con la nueva velocidad.
    if (this.currentUtterance && this.synth && this.synth.speaking) {
      const utterance = this.currentUtterance;
      const text = utterance.text;
      const onStart = utterance.onstart;
      const onEnd = utterance.onend;
      const onError = utterance.onerror;

      this.synth.cancel();

      const fresh = new SpeechSynthesisUtterance(text);
      fresh.rate = this.currentRate;
      fresh.pitch = 1;
      fresh.volume = 1;
      const voice = this.getSpanishVoice();
      if (voice) fresh.voice = voice;
      fresh.onstart = onStart;
      fresh.onend = onEnd;
      fresh.onerror = onError;

      this.currentUtterance = fresh;
      this.isPaused = false;
      this.synth.speak(fresh);
    }
  }

  /**
   * Verificar si está reproduciendo
   * @returns {boolean}
   */
  isPlaying() {
    if (this.currentAudio) {
      return !this.currentAudio.paused || this.isPaused;
    }
    return this.synth && (this.synth.speaking || this.isPaused);
  }

  /**
   * Verificar si hay voces disponibles
   * @returns {boolean}
   */
  isSupported() {
    return 'speechSynthesis' in window;
  }

  /**
   * Reproducir un archivo de audio MP3 real.
   *
   * @param {string} audioFilePath - Ruta del archivo MP3 (ej. ./audio/cunape.mp3)
   * @param {Function} onStart - Callback cuando inicia
   * @param {Function} onEnd - Callback cuando termina
   * @param {Function} onFallback - Se llama si el mp3 no se puede cargar/reproducir
   */
  playAudioFile(audioFilePath, onStart = null, onEnd = null, onFallback = null) {
    const audio = new Audio(audioFilePath);
    audio.playbackRate = this.currentRate;
    this.currentAudio = audio;
    this.isPaused = false;

    audio.onplay = () => {
      this.isPaused = false;
      if (onStart) onStart();
    };

    audio.onended = () => {
      this.isPaused = false;
      this.currentAudio = null;
      if (onEnd) onEnd();
    };

    // Si el archivo no existe o no se puede reproducir, usar el respaldo.
    audio.onerror = () => {
      this.currentAudio = null;
      if (onFallback) {
        onFallback();
      } else if (onEnd) {
        onEnd();
      }
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        this.currentAudio = null;
        if (onFallback) onFallback();
        else if (onEnd) onEnd();
      });
    }
  }
}

// Crear instancia global
const audioService = new AudioService();
