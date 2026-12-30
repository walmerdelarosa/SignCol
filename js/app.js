import { cargar } from './datos.js';
import * as V from './vistas.js';
import * as S from './salud.js';

const main = document.getElementById('contenido');
const RUTAS = {
  inicio: V.inicio, aprender: V.aprender, diccionario: V.diccionario, practicar: V.practicar, abecedario: V.abecedario,
  lengua: V.lengua, acerca: V.acerca, salud: S.guia, 'salud-senas': S.escenas, 'salud-tablero': S.tablero,
  'salud-derechos': S.derechos, 'salud-evidencia': (m) => S.derechos(m, true), 'salud-prueba': S.prueba,
};
const PREFIJOS = [['unidad-', V.unidad], ['sena-', V.ficha], ['momento-', S.momento], ['tema-', (m, t) => V.diccionario(m, { t })]];
const SECCION = [['salud', /^(salud|momento)/], ['diccionario', /^(diccionario|sena|tema)/], ['aprender', /^(aprender|unidad|abecedario|lengua)/], ['practicar', /^practicar/], ['inicio', /^inicio/]];

let primera = true;
function navegar() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'inicio';
  if (h === 'contenido') { main.focus(); return; }
  V.apagarCamara();
  V.quitarAviso();
  const pre = PREFIJOS.find(([p]) => h.startsWith(p));
  main.className = 'v-' + h.split('-')[0];
  window.scrollTo(0, 0);
  if (RUTAS[h]) RUTAS[h](main);
  else if (!pre || pre[1](main, h.slice(pre[0].length)) === false) V.inicio(main);
  const pes = main.querySelector('.pestanas'), act = pes?.querySelector('[aria-current]');
  if (act) pes.scrollLeft = act.offsetLeft - pes.offsetLeft - 20;
  const activa = SECCION.find(([, r]) => r.test(h))?.[0];
  document.querySelectorAll('.menu a').forEach((a) => (a.hash === '#' + activa ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  const t = main.querySelector('h1');
  document.title = h === 'inicio' || !t ? 'Señar, aprende LSC' : `${t.textContent} · Señar`;
  if (!primera && t && h !== 'salud-evidencia') { t.tabIndex = -1; t.focus({ preventScroll: true }); }
  primera = false;
}

cargar().then(() => {
  window.addEventListener('hashchange', navegar);
  navegar();
}).catch((e) => {
  console.error(e);
  main.innerHTML = '<section class="banda"><h1>No se pudieron cargar las señas</h1><p>Revisa tu conexión y vuelve a cargar la página. Si la abriste con doble clic desde tu computador, usa un servidor local: las instrucciones están en el README.</p></section>';
});

if ('serviceWorker' in navigator && document.documentElement.dataset.fotos !== 'paquetes' && /^https?:/.test(location.protocol)) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* funciona igual sin modo sin conexión */ });
}
