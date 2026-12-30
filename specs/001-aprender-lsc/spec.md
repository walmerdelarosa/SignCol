# 001. Aprender LSC

## Requisitos

- **RF-01 Diccionario.** Cuando la persona escribe una palabra, el sistema deberá mostrar las señas que coinciden sin distinguir tildes ni mayúsculas. Si no hay resultados, deberá decirlo y ofrecer otras rutas.
- **RF-02 Lecciones.** Cuando la persona termina las tarjetas de una lección, el sistema deberá ofrecer una prueba con esas señas y guardar el mejor resultado.
- **RF-03 Práctica.** Cuando la persona responde, el sistema deberá indicar la respuesta correcta y programar el repaso: hoy si falla, más tarde si acierta. El sistema deberá excluir opciones con señas idénticas.
- **RF-04 Salud.** El sistema deberá agrupar las señas por momento de la consulta, citar las fuentes y advertir que las señas clave no son una traducción.
- **RF-05 Tablero.** Cuando la persona toca una opción, el sistema deberá reflejarla en un resumen en español. Si la opción puede indicar una urgencia, entonces el sistema deberá mostrar una alerta. El sistema no deberá guardar ni enviar lo señalado.

## Casos límite

- Sin conexión: después de la primera visita, la aplicación y las señas de salud siguen disponibles.
- Sin almacenamiento local: la página funciona, sin recordar el progreso.
- Sin cámara o sin permiso: se explica y se sugiere un espejo.
- Dirección desconocida: se muestra el inicio.
