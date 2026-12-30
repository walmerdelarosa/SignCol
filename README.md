<p align="center">
  <a href="https://walmerdelarosa.github.io/SignCol/"><img src="docs/imagenes/portada.webp" alt="Señar: aprende lengua de señas colombiana desde el celular" width="100%"></a>
</p>

<h3 align="center">1181 señas en tu bolsillo. Gratis, sin registro y sin anuncios.</h3>

<p align="center">
  <a href="https://walmerdelarosa.github.io/SignCol/"><img src="docs/imagenes/probar.svg" alt="Probar ahora" height="56"></a>
</p>

**Señar** es un proyecto independiente para que más personas en Colombia puedan conversar en lengua de señas. Entras, buscas una palabra, ves cómo se hace y la practicas. En tu primera visita ya puedes saludar, presentarte y deletrear tu nombre.

---

## Busca cualquier palabra

<img src="docs/imagenes/diccionario.webp" alt="Mosaico de señas con un buscador que dice: ¿cómo se dice…?" width="100%">

Escribe «fiebre», «gracias» o «hermano» y aparece la seña con su foto, la explicación paso a paso y la forma exacta de la mano. Son **39 temas**, de la familia a los animales. ¿Quieres comprobar si te sale bien? Abre la cámara y compárate con la foto.

## Aprende y que no se te olvide

<img src="docs/imagenes/aprender.webp" alt="Escalera de repaso a 1, 3, 7, 14 y 30 días junto a una pregunta de práctica" width="100%">

- **16 lecciones cortas:** saludos, preguntas, números, familia, emociones y más.
- **Repaso inteligente:** practicas más lo que te cuesta y menos lo que ya dominas.
- **Alfabeto manual:** deletrea tu nombre y reta a tus ojos a leer palabras letra por letra.

## Hecho también para quienes cuidan

<img src="docs/imagenes/salud.webp" alt="Tablero con una silueta para señalar dónde duele, escala de dolor y señas de salud" width="100%">

Una persona sorda llega a consulta. ¿Cómo la recibes?

El **módulo de salud** reúne lo que necesitas para que se sienta bienvenida y acompañar el trabajo del intérprete:

- **Señas por momento:** diez grupos: recibir, preguntar síntomas, ubicar el dolor, examinar, explicar el tratamiento, urgencias y más.
- **Tablero para señalar:** el paciente toca qué siente, dónde, cuánto y desde cuándo. La página arma el resumen en español.
- **Guía de atención:** qué hacer antes, durante y al terminar la consulta.
- **Derechos y evidencia:** normas colombianas y estudios, con sus referencias.

<p align="center"><a href="https://walmerdelarosa.github.io/SignCol/#salud"><b>Entrar al módulo de salud</b></a> · <a href="https://walmerdelarosa.github.io/SignCol/#salud-tablero"><b>Abrir el tablero</b></a></p>

## Por qué te va a gustar

- **Funciona sin internet:** las señas de salud y las que ya viste quedan guardadas en tu dispositivo.
- **Se instala como una app** en el celular o el computador.
- **Es privada:** no pide cuenta ni guarda lo que señala un paciente.
- **Es accesible:** se maneja con teclado y tiene modo oscuro.
- **Es ligera:** HTML, CSS y JavaScript puros, sin dependencias.

## Para desarrollar

```bash
git clone https://github.com/walmerdelarosa/SignCol.git
cd SignCol
python -m http.server 8000   # abre http://localhost:8000
npm test                     # pruebas, con Node.js 22 o posterior
```

<details>
<summary>Estructura del proyecto</summary>

```
index.html       Página única
css/  js/        Estilos y lógica (el módulo de salud está en js/salud.js)
datos/           Señas, lecciones y contenido de salud en JSON
img/             Señas, alfabeto y formas de la mano
herramientas/    extraer.py y empaquetar.py
pruebas/         Pruebas automáticas
docs/  specs/    Documentación
```

Las lecciones se editan en `datos/lecciones.json` y el módulo de salud en `datos/salud.json`. Si cambias fotos, sube el número de `VERSION` en `sw.js`.

</details>

¿Eres señante, intérprete o trabajas en salud? Tus ideas mejoran el proyecto: [abre un issue](https://github.com/walmerdelarosa/SignCol/issues).

## Créditos

Creado por [WALMER D'R](https://github.com/walmerdelarosa).

Las fotos, los dibujos y las descripciones de las señas son del *Diccionario Básico de la Lengua de Señas Colombiana* (INSOR e Instituto Caro y Cuervo, 2006).
