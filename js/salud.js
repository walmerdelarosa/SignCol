// Módulo para profesionales de la salud.
import { esc, resumenTablero } from './nucleo.js';
import { D, foto, hidratar } from './datos.js';
import { cuestionario, tarjeta } from './practica.js';

const PESTANAS = [['salud', 'Guía de atención'], ['salud-senas', 'Señas por momento'], ['salud-tablero', 'Tablero'], ['salud-derechos', 'Derechos y recursos'], ['salud-prueba', 'Autoevaluación']];

const marco = (activa, titulo, bajada, cuerpo) => `
  <section class="banda sol cab-salud">
    <h1>${titulo}</h1>
    <p>${bajada}</p>
    <nav class="pestanas" aria-label="Módulo de salud">${PESTANAS.map(([h, n]) => `<a href="#${h}"${h === activa ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
  </section>
  <section class="banda">${cuerpo}</section>`;

const cita = (ns) => ns.length ? ` <span class="citas">${ns.map((n) => `<a href="#salud-evidencia" aria-label="Fuente ${n}">${n}</a>`).join(' ')}</span>` : '';

export function guia(main) {
  main.innerHTML = marco('salud', 'Atender a una persona sorda',
    'Aprender señas acerca y da confianza. Para diagnósticos, riesgos y consentimientos, necesitas un intérprete.',
    `<div class="pasos">${D.salud.guia.map((g) => `<article><h2>${g.n}</h2><ul>${g.p.map(([a, b, c]) => `<li><h3>${a}</h3><p>${b}${cita(c)}</p></li>`).join('')}</ul></article>`).join('')}</div>
     <p class="nota">Los números llevan a las fuentes. Los puntos sin número son recomendaciones de este material, sin una fuente citada.</p>
     <p class="acciones"><a class="boton" href="#salud-senas">Aprender las señas</a><a class="boton claro" href="#salud-tablero">Abrir el tablero</a></p>`);
}

export function escenas(main) {
  main.innerHTML = marco('salud-senas', 'Señas para cada momento de la consulta',
    'Diez grupos de señas del diccionario, en el orden en que suelen necesitarse.',
    `<div class="momentos">${D.salud.escenas.map((e) => `
      <a href="#momento-${e.id}"><span class="lamina">${foto(D.porId.get(e.s[0]), 0, '')}</span><span><b>${e.n}</b><small>${e.r}</small><small>${e.s.length} señas</small></span></a>`).join('')}</div>
     <div class="falta"><h2>Lo que este diccionario no trae</h2>
     <p>El diccionario es de 2006 y de vocabulario básico. No incluye, por ejemplo: ${D.salud.faltan.join(', ')}. No las improvises: búscalas en el <a href="https://educativo.insor.gov.co/diccionario/">diccionario virtual del INSOR</a>, usa el <a href="#salud-tablero">tablero</a> o confírmalas con un intérprete.</p></div>`);
  hidratar(main);
}

export function momento(main, id) {
  const e = D.salud.escenas.find((x) => x.id === id);
  if (!e) return false;
  main.innerHTML = marco('salud-senas', e.n, e.r, `
    <p><a href="#salud-senas">Todos los momentos</a></p>
    <div id="zona">
      <div class="rejilla">${e.s.map((s) => tarjeta(D.porId.get(s))).join('')}</div>
      <p class="acciones"><button class="boton" id="probar">Ponerme a prueba con estas señas</button></p>
      <h2>Señas clave para decirlo</h2>
      <p class="nota">Son las señas que sostienen el mensaje, no una traducción. Falta que las valide una persona sorda señante o un intérprete.</p>
      ${e.claves.map((k) => `<div class="clave"><h3>${esc(k.e)}</h3><div class="tira">${k.s.map((s) => tarjeta(D.porId.get(s))).join('')}</div>${k.nota ? `<p>${k.nota}</p>` : ''}</div>`).join('')}
      <h2>Un ejemplo del diccionario</h2>
      <blockquote class="glosa"><b>${esc(e.ej.g)}</b><p>${esc(e.ej.e)}</p><small>Página ${e.ej.pg}. La primera línea es la glosa: una seña por palabra. <a href="#lengua">Cómo leerla</a></small></blockquote>
    </div>`);
  hidratar(main);
  main.querySelector('#probar').addEventListener('click', () =>
    cuestionario(main.querySelector('#zona'), { ids: e.s, cuantas: 10, volver: '#salud-senas' }));
  return true;
}

// Silueta de 200 × 440. Cada zona es un trazo que se puede tocar.
const espejo = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${200 - x},${y}`);
const TRAZOS = {
  cabeza: 'M100,8 C121,8 129,24 127,42 C125,60 114,72 100,72 C86,72 75,60 73,42 C71,24 79,8 100,8 Z',
  cuello: 'M88,70 L112,70 L113,86 L122,93 L78,93 L87,86 Z',
  pecho: 'M78,93 L122,93 C134,95 142,100 144,110 L139,160 L61,160 L56,110 C58,100 66,95 78,93 Z',
  abdomen: 'M61,160 L139,160 C136,178 136,192 139,208 L61,208 C64,192 64,178 61,160 Z',
  pelvis: 'M61,208 L139,208 C143,222 145,234 145,246 L104,254 L96,254 L55,246 C55,234 57,222 61,208 Z',
  brazo: 'M55,102 C44,104 38,114 36,128 L30,176 L22,226 L38,229 L50,182 L58,136 Z',
  mano: 'M22,226 L38,229 C40,240 38,252 33,262 C27,268 18,266 16,258 C14,246 17,236 22,226 Z',
  pierna: 'M55,246 L97,254 L95,318 C94,344 91,372 89,398 L68,398 C66,374 62,348 60,322 C56,294 54,270 55,246 Z',
  pie: 'M68,398 L89,398 L90,412 C90,424 82,428 70,428 C58,428 54,424 58,418 C64,412 67,406 68,398 Z',
};
const ZONAS = {
  frente: [['Cabeza', TRAZOS.cabeza], ['Cuello', TRAZOS.cuello], ['Pecho', TRAZOS.pecho], ['Abdomen', TRAZOS.abdomen], ['Pelvis o genitales', TRAZOS.pelvis],
    ['Brazo derecho', TRAZOS.brazo], ['Mano derecha', TRAZOS.mano], ['Pierna derecha', TRAZOS.pierna], ['Pie derecho', TRAZOS.pie],
    ['Brazo izquierdo', espejo(TRAZOS.brazo)], ['Mano izquierda', espejo(TRAZOS.mano)], ['Pierna izquierda', espejo(TRAZOS.pierna)], ['Pie izquierdo', espejo(TRAZOS.pie)]],
  espalda: [['Parte de atrás de la cabeza', TRAZOS.cabeza], ['Nuca', TRAZOS.cuello], ['Espalda alta', TRAZOS.pecho], ['Espalda baja', TRAZOS.abdomen], ['Glúteos', TRAZOS.pelvis],
    ['Brazo izquierdo por detrás', TRAZOS.brazo], ['Dorso de la mano izquierda', TRAZOS.mano], ['Pierna izquierda por detrás', TRAZOS.pierna], ['Talón izquierdo', TRAZOS.pie],
    ['Brazo derecho por detrás', espejo(TRAZOS.brazo)], ['Dorso de la mano derecha', espejo(TRAZOS.mano)], ['Pierna derecha por detrás', espejo(TRAZOS.pierna)], ['Talón derecho', espejo(TRAZOS.pie)]],
};
const cuerpo = (lado, titulo) => `<figure><svg viewBox="8 0 184 436" role="group" aria-label="${titulo}">${ZONAS[lado].map(([n, d]) => `<path d="${d}" data-zona="${n}" role="button" tabindex="0" aria-pressed="false" aria-label="${n}"><title>${n}</title></path>`).join('')}</svg><figcaption>${titulo}</figcaption></figure>`;

let sel = nuevoTablero();
function nuevoTablero() { return { sintomas: [], zonas: [], dolor: null, tiempo: '', antecedentes: [] }; }

export function mostrarGrande(texto, id) {
  const g = document.getElementById('grande');
  const antes = document.activeElement;
  const s = id && D.porId.get(id);
  g.innerHTML = `<button class="boton claro" id="cerrar-grande">Cerrar</button>${s ? `<div class="lamina">${foto(s)}</div>` : ''}<p class="${texto.length > 60 ? 'largo' : ''}">${esc(texto)}</p>`;
  hidratar(g);
  g.hidden = false;
  document.body.classList.add('fijo');
  const cerrar = () => { g.hidden = true; document.body.classList.remove('fijo'); document.removeEventListener('keydown', tecla); antes?.focus?.(); };
  const tecla = (e) => { if (e.key === 'Escape') cerrar(); if (e.key === 'Tab') { e.preventDefault(); } };
  document.addEventListener('keydown', tecla);
  window.addEventListener('hashchange', cerrar, { once: true });
  g.querySelector('#cerrar-grande').addEventListener('click', cerrar);
  g.querySelector('#cerrar-grande').focus();
}

export function tablero(main) {
  sel = nuevoTablero();
  const T = D.salud.tablero;
  const ficha = ([n, id, alerta], grupo) => `<button class="ficha" data-grupo="${grupo}" data-n="${esc(n)}" data-id="${id || ''}" ${alerta ? 'data-alerta="1"' : ''} ${grupo === 'mensaje' ? '' : 'aria-pressed="false"'}>${id ? `<span class="lamina">${foto(D.porId.get(id), 0, '')}</span>` : ''}<b>${esc(n)}</b></button>`;
  main.innerHTML = marco('salud-tablero', 'Tablero para señalar',
    'Pásale el teléfono o la tableta a la persona para que toque lo que siente. Nada se guarda ni se envía.',
    `<div class="tablero">
      <h2>Respuestas rápidas</h2><p class="nota">Al tocar, el mensaje se ve en grande. La foto es una seña relacionada, no la traducción completa.</p>
      <div class="fichas">${T.rapidas.map((x) => ficha(x, 'mensaje')).join('')}</div>
      <h2>¿Qué siente?</h2><div class="fichas">${T.sintomas.map((x) => ficha(x, 'sintomas')).join('')}</div>
      <p class="alerta" id="alerta" role="alert" hidden>Puede ser una urgencia. Avisa ya al personal de salud. Fuera del hospital, pide ayuda en la línea 123.</p>
      <h2>¿Dónde?</h2><div class="cuerpos">${cuerpo('frente', 'De frente')}${cuerpo('espalda', 'De espaldas')}</div><p id="zonas" class="nota" aria-live="polite">Toca las partes que duelen o molestan.</p>
      <h2>¿Cuánto duele?</h2>
      <div class="escala" role="group" aria-label="Dolor de 0 a 10">${Array.from({ length: 11 }, (_, i) => `<button data-dolor="${i}" aria-pressed="false" style="--n:${i}">${i}</button>`).join('')}</div>
      <p class="extremos"><span>Nada</span><span>El peor dolor</span></p>
      <h2>¿Desde cuándo?</h2><div class="fichas">${T.tiempo.map((x) => ficha(x, 'tiempo')).join('')}</div>
      <h2>¿Tiene o ha tenido?</h2><div class="fichas">${T.antecedentes.map((x) => ficha(x, 'antecedentes')).join('')}</div>
      <div class="resumen"><h2>Resumen</h2><p id="texto" aria-live="polite"></p>
        <p class="acciones"><button class="boton" id="ver-grande">Ver en grande</button><button class="boton claro" id="copiar">Copiar</button><button class="boton claro" id="borrar">Borrar todo</button></p>
        <p class="nota">Apoyo para la conversación. No es una historia clínica ni un triaje: confirma cada dato.</p></div>
      <h2>Del personal para la persona</h2><p class="nota">Toca una frase y muéstrale la pantalla.</p>
      <div class="fichas">${T.personal.map((x) => ficha(x, 'mensaje')).join('')}</div>
    </div>`);
  hidratar(main);
  const texto = main.querySelector('#texto'), aviso = main.querySelector('#alerta');
  const pintar = () => {
    const r = resumenTablero(sel);
    texto.textContent = r || 'Todavía no se ha señalado nada.';
    main.querySelector('#zonas').textContent = sel.zonas.length ? sel.zonas.join(', ') : 'Toca las partes que duelen o molestan.';
    main.querySelector('#ver-grande').disabled = main.querySelector('#copiar').disabled = !r;
    aviso.hidden = !main.querySelector('.ficha[data-alerta][aria-pressed=true]');
  };
  const alternar = (lista, v, el) => {
    const i = lista.indexOf(v);
    i < 0 ? lista.push(v) : lista.splice(i, 1);
    el.setAttribute('aria-pressed', i < 0);
  };
  main.querySelectorAll('.ficha').forEach((b) => b.addEventListener('click', () => {
    const { grupo, n, id } = b.dataset;
    if (grupo === 'mensaje') return mostrarGrande(n, id);
    if (grupo === 'tiempo') {
      const igual = sel.tiempo === n;
      main.querySelectorAll('[data-grupo=tiempo]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      sel.tiempo = igual ? '' : n;
      b.setAttribute('aria-pressed', !igual);
    } else alternar(sel[grupo], n, b);
    pintar();
  }));
  main.querySelectorAll('[data-zona]').forEach((z) => {
    const tocar = () => { alternar(sel.zonas, z.dataset.zona, z); pintar(); };
    z.addEventListener('click', tocar);
    z.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(); } });
  });
  main.querySelectorAll('[data-dolor]').forEach((b) => b.addEventListener('click', () => {
    const v = +b.dataset.dolor, igual = sel.dolor === v;
    sel.dolor = igual ? null : v;
    main.querySelectorAll('[data-dolor]').forEach((x) => x.setAttribute('aria-pressed', String(!igual && x === b)));
    pintar();
  }));
  main.querySelector('#ver-grande').addEventListener('click', () => mostrarGrande(texto.textContent));
  main.querySelector('#copiar').addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText(texto.textContent); e.target.textContent = 'Copiado'; } catch { e.target.textContent = 'No se pudo copiar'; }
    setTimeout(() => { e.target.textContent = 'Copiar'; }, 1800);
  });
  main.querySelector('#borrar').addEventListener('click', () => { tablero(main); main.querySelector('h1').scrollIntoView(); });
  pintar();
}

export function derechos(main, irA) {
  const S = D.salud;
  main.innerHTML = marco('salud-derechos', 'Derechos, recursos y evidencia',
    'Qué exige la norma en Colombia, a quién acudir y qué tan sólida es la evidencia.', `
    <h2>Lo que dice la norma</h2>
    <div class="normas">${S.derechos.map((d) => `<article><h3>${d.n}</h3><p>${d.t}</p><a href="${d.u}">${d.f}</a></article>`).join('')}</div>
    <p class="nota">Resumen informativo, no asesoría jurídica. Verifica la vigencia antes de citarla.</p>
    <h2>Dónde conseguir apoyo</h2>
    <div class="normas">${S.recursos.map((d) => `<article><h3>${d.n}</h3><p>${d.t}</p><a href="${d.u}">${d.a}</a></article>`).join('')}</div>
    <p class="nota">Revisado el 30 de diciembre de 2026. Estos servicios cambian de una vigencia a otra.</p>
    <h2 id="evidencia" tabindex="-1">Evidencia y fuentes</h2>
    <ol class="fuentes">${S.evidencia.map((e) => `<li><p>${esc(e.c)} ${e.doi ? `<a href="https://doi.org/${e.doi}">doi:${e.doi}</a>` : `<a href="${e.u}">Abrir documento</a>`}</p><p><strong>Qué aporta:</strong> ${e.h}</p><p><strong>Límite:</strong> ${e.l}</p></li>`).join('')}</ol>`);
  if (irA) main.querySelector('#evidencia').scrollIntoView();
}

export function prueba(main) {
  const P = D.salud.prueba;
  let i = 0, bien = 0;
  main.innerHTML = marco('salud-prueba', 'Autoevaluación', 'Ocho situaciones de consulta. Después puedes practicar las señas de salud.', '<div id="zona"></div>');
  const zona = main.querySelector('#zona');
  const pintar = () => {
    if (i === P.length) {
      zona.innerHTML = `<div class="prueba resultado"><h2 tabindex="-1">Respondiste bien ${bien} de ${P.length}</h2><p>Sigue con las señas: diez preguntas al azar de este módulo.</p><p class="acciones"><button class="boton" id="senas">Practicar señas de salud</button><a class="boton claro" href="#salud">Volver a la guía</a></p></div>`;
      zona.querySelector('#senas').addEventListener('click', () => cuestionario(zona, { ids: [...new Set(D.salud.escenas.flatMap((e) => e.s))], cuantas: 10, volver: '#salud' }));
      return zona.querySelector('h2').focus();
    }
    const q = P[i];
    zona.innerHTML = `<div class="prueba"><p class="cuenta">Situación ${i + 1} de ${P.length}</p><div class="avance"><i style="width:${(i / P.length) * 100}%"></i></div><h2 tabindex="-1">${q.p}</h2><div class="opciones una-col">${q.o.map((o, n) => `<button data-n="${n}">${o}</button>`).join('')}</div><div class="respuesta" role="status"></div></div>`;
    const bs = [...zona.querySelectorAll('.opciones button')];
    bs.forEach((b) => b.addEventListener('click', () => {
      const ok = +b.dataset.n === q.c;
      bs.forEach((x) => { x.disabled = true; if (+x.dataset.n === q.c) x.classList.add('bien'); });
      if (ok) bien++; else b.classList.add('mal');
      const r = zona.querySelector('.respuesta');
      r.innerHTML = `<p><strong>${ok ? 'Correcto.' : 'No es la mejor opción.'}</strong> ${q.x}</p><button class="boton">${i + 1 === P.length ? 'Ver resultado' : 'Siguiente'}</button>`;
      r.querySelector('button').addEventListener('click', () => { i++; pintar(); zona.querySelector('h2')?.focus({ preventScroll: true }); });
      r.querySelector('button').focus();
    }));
  };
  pintar();
}
