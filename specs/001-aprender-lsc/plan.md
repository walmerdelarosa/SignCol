# Plan

- **Stack:** HTML, CSS y módulos de JavaScript sin dependencias. Es lo más simple que cumple con GitHub Pages, uso sin conexión y mantenimiento por una persona.
- **Datos:** `extraer.py` convierte el PDF en JSON e imágenes WebP. Se omiten las definiciones y los ejemplos: la ficha enlaza la página del PDF original.
- **Navegación:** por `#ruta`, compatible con cualquier alojamiento estático.
- **Progreso:** `localStorage`, clave `senar.v1`, con cajas de 0, 1, 3, 7, 14 y 30 días.
- **Sin conexión:** `sw.js`. Imágenes: primero la copia guardada. Lo demás: primero la red.
- **Pruebas:** `node --test` para la lógica y la integridad de los datos.
