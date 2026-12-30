# Señar

Página web gratuita para aprender **lengua de señas colombiana (LSC)**, con un módulo para profesionales de la salud.

- **Diccionario:** 1181 señas con foto, instrucciones y forma de la mano. Buscador y 39 temas.
- **Lecciones:** 16 unidades con tarjetas y prueba, más el alfabeto manual.
- **Práctica:** repaso espaciado, pruebas por tema, lectura de deletreo y comparación con la cámara.
- **Salud:** guía de atención, señas por momento de la consulta, tablero para que el paciente señale, derechos y recursos en Colombia, evidencia y autoevaluación.
- Funciona sin conexión después de la primera visita. Las señas de salud quedan guardadas desde el inicio.

No usa cuentas, servidor, claves ni rastreadores.

## Derechos del contenido

Las fotos, los dibujos y las descripciones provienen del *Diccionario Básico de la Lengua de Señas Colombiana* (INSOR, Instituto Caro y Cuervo y Ministerio de Educación Nacional, 2006) y pertenecen a sus titulares. El PDF no indica una licencia que autorice redistribuirlos: la autorización está **pendiente** ([carta de solicitud](docs/solicitud-permiso.md)). Este proyecto es independiente, educativo y sin ánimo de lucro. Si eres titular y quieres que se retire algo, abre un *issue*.

## Ver la página en tu computador

Necesitas Python 3. Abrir `index.html` con doble clic no funciona, porque el navegador bloquea la carga de datos.

```bash
python -m http.server 8000
```

Abre <http://localhost:8000>.

## Publicar en GitHub Pages

1. En GitHub: **Settings → Pages → Deploy from a branch → `main` y `/ (root)` → Save**.
2. Al cabo de unos minutos queda en <https://walmerdelarosa.github.io/SignCol/>.

Para descargar el proyecto: `git clone https://github.com/walmerdelarosa/SignCol.git`

## Estructura

```
index.html            Página única
css/estilos.css       Estilos, con modo claro y oscuro
js/nucleo.js          Lógica sin interfaz (búsqueda, preguntas, repaso)
js/datos.js           Carga de datos e imágenes
js/estado.js          Progreso en el navegador
js/practica.js        Tarjetas, cuestionario y deletreo
js/vistas.js          Secciones generales
js/salud.js           Módulo de salud
datos/                senas.json, lecciones.json y salud.json
img/                  Señas, alfabeto y configuraciones manuales
herramientas/         extraer.py (PDF a datos) y empaquetar.py
pruebas/              Pruebas automáticas
docs/ y specs/        Ficha, principios, especificación y tareas
```

## Editar el contenido

- **Lecciones:** `datos/lecciones.json`. Cada seña se nombra por su `id` de `senas.json`.
- **Salud:** `datos/salud.json`.
- **Volver a extraer el diccionario:** `pip install pymupdf pillow` y luego `python herramientas/extraer.py ruta/al.pdf`.
- **Al publicar cambios en las fotos:** sube el número de `VERSION` en `sw.js`.

## Pruebas

Necesitas Node.js 22 o posterior.

```bash
npm test
```

## Límites

- El diccionario es de 2006 y recoge señas de Bogotá y el Valle. Hay variación regional y señas que han cambiado.
- Una foto no muestra ritmo ni expresión. Es un complemento de las clases con docentes sordos.
- Las «señas clave» del módulo de salud son una propuesta **pendiente de validación** por personas sordas señantes o intérpretes.
- No reemplaza a un intérprete ni sirve para obtener consentimiento informado.

## Problemas comunes

| Qué ves | Qué hacer |
|---|---|
| «No se pudieron cargar las señas» | Usa el servidor local. No abras el archivo con doble clic. |
| La página no muestra tus cambios | Recarga dos veces o borra los datos del sitio. |
| La cámara no abre | Da permiso en el navegador. Solo funciona en `https` o `localhost`. |
| Error 404 en GitHub Pages | Revisa que `index.html` esté en la raíz de `main` y espera unos minutos. |
