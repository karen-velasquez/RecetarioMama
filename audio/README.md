# Carpeta de audios reales

Coloca aquí los archivos `.mp3` con la voz real de mamá leyendo cada receta.

## Cómo asociar un audio a una receta

1. Sube el archivo mp3 a esta carpeta, por ejemplo:

   ```
   audio/
     cunape.mp3
     sopa-mani.mp3
   ```

2. En el archivo JSON de la categoría correspondiente (`data/masas.json`,
   `data/comidas.json`, etc.), agrega el campo `audioFile` a la receta con el
   nombre exacto del archivo:

   ```json
   {
     "id": "cunape",
     "nombre": "Cuñapé",
     "audioFile": "cunape.mp3"
   }
   ```

## Comportamiento

- **Si existe el mp3** indicado en `audioFile` → la app reproduce la voz real.
- **Si no hay `audioFile`** (o el archivo no se puede cargar) → la app usa
  automáticamente la lectura por voz sintética (SpeechSynthesis).

No necesitas tocar el código: la lógica está en `js/AudioService.js`.
