import { esc, buscar, letras, manosCitadas, vencidas } from './nucleo.js';
import { D, tema, foto, fotos, mano, configuracion, hidratar } from './datos.js';
import { estado } from './estado.js';
import { cuestionario, tarjeta, tarjetas, lecturaDeletreo } from './practica.js';

const PDF = 'https://www.colombiaaprende.edu.co/sites/default/files/files_public/2022-04/Diccionario-lengua-de-senas.pdf';
export const quitarAviso = () => { document.getElementById('aviso').textContent = ''; };
const avisar = (t) => { const a = document.getElementById('aviso'); a.textContent = t; clearTimeout(avisar.t); avisar.t = setTimeout(() => { a.textContent = ''; }, 2500); };

export function inicio(main) {
  const u = D.unidades;
  const sigue = u.find((x) => estado.unidad(x.id) < 70) ?? u[0];
  const pend = vencidas(estado.fichas).length;
  main.innerHTML = `
    <section class="heroe">
      <div class="heroe-texto">
        <h1>Aprende lengua de señas colombiana</h1>
        <p>${D.senas.length.toLocaleString('es-CO')} señas con foto y explicación, lecciones cortas y un módulo para quienes trabajan en salud.</p>
        <p class="acciones"><a class="boton oscuro" href="#unidad-${sigue.id}">${Object.keys(estado.fichas).length ? 'Continuar: ' + esc(sigue.n) : 'Empezar por los saludos'}</a>${pend ? `<a class="boton claro" href="#practicar">Repasar ${pend}</a>` : ''}</p>
      </div>
      <a class="heroe-foto" href="#sena-decir-hola">${foto(D.porId.get('decir-hola'))}<span>Hola</span></a>
      <form class="deletreo" id="f-deletreo"><label for="palabra">Deletrea tu nombre con las manos</label>
        <input id="palabra" type="text" maxlength="24" value="Colombia" autocomplete="off" spellcheck="false">
        <div class="manos" id="manos" aria-live="polite"></div></form>
    </section>
    <section class="banda"><h2>Lecciones</h2><p>Cada una toma pocos minutos: miras las señas, las imitas y te pones a prueba.</p>${ruta(u.slice(0, 6))}<p class="acciones"><a class="boton claro" href="#aprender">Ver las ${u.length} lecciones</a></p></section>
    <section class="banda sol dos">
      <div><h2>¿Trabajas en salud?</h2><p>Señas para cada momento de la consulta, un tablero para que el paciente señale lo que siente, y lo que la norma colombiana pide a las IPS.</p>
      <p class="acciones"><a class="boton oscuro" href="#salud">Entrar al módulo de salud</a><a class="boton claro" href="#salud-tablero">Abrir el tablero</a></p></div>
      <div class="trio">${['medico', 'fiebre', 'medicamento'].map((i) => tarjeta(D.porId.get(i))).join('')}</div>
    </section>
    <section class="banda noche"><h2>Es una lengua, no un lenguaje de gestos</h2>
      <p>La LSC tiene vocabulario y gramática propios, distintos del español. Cambia entre regiones y no es igual a la lengua de señas de otros países.</p><p class="acciones"><a class="boton claro" href="#lengua">Entender cómo funciona</a></p></section>`;
  const campo = main.querySelector('#palabra'), manos = main.querySelector('#manos');
  const pintar = () => {
    manos.innerHTML = letras(campo.value).map((l) => (l === ' ' ? '<i></i>' : `<span>${mano(l)}<b>${l.toUpperCase()}</b></span>`)).join('') || '<p>Escribe una palabra.</p>';
    hidratar(manos);
  };
  campo.addEventListener('input', pintar);
  campo.addEventListener('focus', () => campo.select());
  main.querySelector('#f-deletreo').addEventListener('submit', (e) => e.preventDefault());
  pintar();
  hidratar(main);
}

const ruta = (lista) => `<div class="ruta">${lista.map((u) => {
  const p = estado.unidad(u.id);
  return `<a href="#unidad-${u.id}"><span class="lamina">${foto(D.porId.get(u.s[0]), 0, '')}</span><b>${u.n}</b><small>${p ? `Mejor resultado: ${p} %` : `${u.s.length} señas`}</small></a>`;
}).join('')}</div>`;

export function aprender(main) {
  const hechas = D.unidades.filter((u) => estado.unidad(u.id) >= 70).length;
  main.innerHTML = `<section class="banda turquesa"><h1>Lecciones</h1><p>${hechas ? `Llevas ${hechas} de ${D.unidades.length}. ` : ''}Puedes seguir el orden o entrar a la que necesites.</p></section>
    <section class="banda"><a class="franja" href="#abecedario"><span class="manos">${['l', 's', 'c'].map(mano).join('')}</span><span><b>Alfabeto manual</b><small>27 letras para deletrear nombres y palabras sin seña</small></span></a>${ruta(D.unidades)}</section>`;
  hidratar(main);
}

export function unidad(main, id) {
  const u = D.unidades.find((x) => x.id === id);
  if (!u) return false;
  main.innerHTML = `<section class="banda turquesa"><h1>${u.n}</h1><p>${u.r}</p></section><section class="banda"><div id="zona"></div><div id="lista-leccion"><h2>Señas de esta lección</h2><div class="rejilla">${u.s.map((s) => tarjeta(D.porId.get(s))).join('')}</div></div></section>`;
  hidratar(main);
  const zona = main.querySelector('#zona');
  tarjetas(zona, u.s, () => {
    main.querySelector('#lista-leccion').remove();      // no dejar las respuestas a la vista
    cuestionario(zona, { ids: u.s, cuantas: 8, volver: '#aprender', alTerminar: (p) => estado.terminarUnidad(u.id, p) });
  });
}

const filtro = { q: '', t: '' };
export function diccionario(main, params = {}) {
  if (params.t !== undefined) { filtro.t = params.t; filtro.q = ''; }
  main.innerHTML = `<section class="banda turquesa"><h1>Diccionario</h1>
    <form class="busca" id="f-busca"><div><label for="q">Busca una palabra</label><input id="q" type="search" value="${esc(filtro.q)}" placeholder="Por ejemplo: fiebre" autocomplete="off"></div>
    <div><label for="t">Tema</label><select id="t"><option value="">Todos los temas</option><option value="*">Mis señas guardadas</option>${D.temas.map((t) => `<option value="${t.id}">${t.nombre}</option>`).join('')}</select></div></form></section>
    <section class="banda"><p id="cuantas" role="status"></p><div class="rejilla" id="lista"></div><p class="acciones"><button class="boton claro" id="mas">Mostrar más</button></p></section>`;
  const q = main.querySelector('#q'), t = main.querySelector('#t'), lista = main.querySelector('#lista'), mas = main.querySelector('#mas');
  t.value = filtro.t;
  let res = [], n = 0;
  const agregar = () => {
    lista.insertAdjacentHTML('beforeend', res.slice(n, n + 48).map(tarjeta).join(''));
    n += 48;
    mas.hidden = n >= res.length;
    hidratar(lista);
  };
  const filtrar = () => {
    filtro.q = q.value; filtro.t = t.value;
    const base = t.value === '*' ? D.senas.filter((s) => estado.guardadas.includes(s.id)) : D.senas;
    res = buscar(base, q.value, t.value === '*' ? '' : t.value);
    n = 0; lista.innerHTML = '';
    main.querySelector('#cuantas').innerHTML = res.length ? `${res.length.toLocaleString('es-CO')} ${res.length === 1 ? 'seña' : 'señas'}`
      : t.value === '*' ? 'Aún no guardas señas. Ábrelas y toca «Guardar».'
        : `No está en el diccionario impreso de 2006. Prueba con otra palabra, deletréala con el <a href="#abecedario">alfabeto manual</a> o búscala en el <a href="https://educativo.insor.gov.co/diccionario/">diccionario virtual del INSOR</a>.`;
    agregar();
  };
  let espera;
  q.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(filtrar, 120); });
  t.addEventListener('change', filtrar);
  mas.addEventListener('click', agregar);
  main.querySelector('#f-busca').addEventListener('submit', (e) => { e.preventDefault(); filtrar(); q.blur(); });
  filtrar();
}

let camara = null;
export const apagarCamara = () => { camara?.getTracks().forEach((p) => p.stop()); camara = null; };

export function ficha(main, id) {
  const s = D.porId.get(id);
  if (!s) return false;
  const grupo = D.senas.filter((x) => x.t === s.t), k = grupo.indexOf(s);
  const manos = manosCitadas(s.d).map((c) => [c, configuracion(c)]).filter(([, h]) => h);
  const deLetra = s.d.match(/'([A-ZÑ])' del alfabeto manual/);
  if (deLetra && !manos.length) manos.push([deLetra[1], mano(deLetra[1].toLowerCase())]);
  main.innerHTML = `<section class="ficha-sena">
    <div class="escenario"><div class="fotos">${fotos(s)}</div><video id="espejo" playsinline muted hidden></video></div>
    <div class="datos">
      <p><a href="#tema-${s.t}">${tema(s.t)}</a></p>
      <h1>${esc(s.p)}</h1>
      <h2>Cómo se hace</h2><p>${esc(s.d)}</p>
      ${s.t === 'profesiones' && s.id !== 'profesion-profesional' ? '<p class="nota">En los nombres de profesión se agrega la seña <a href="#sena-persona">Persona</a>, antes o después.</p>' : ''}
      ${manos.length ? `<h2>Forma de la mano</h2><div class="formas">${manos.map(([c, h]) => `<figure>${h}<figcaption>${c}</figcaption></figure>`).join('')}</div>` : ''}
      <p class="acciones"><button class="boton" id="cam">Practicar con mi cámara</button><button class="boton claro" id="guardar" aria-pressed="${estado.guardadas.includes(s.id)}">${estado.guardadas.includes(s.id) ? 'Guardada' : 'Guardar'}</button></p>
      <p class="nota" id="nota-cam">Tu imagen se ve solo en este dispositivo: no se graba ni se envía.</p>
      <p class="nota">Glosa: ${esc(s.g)}. <a href="${PDF}#page=${s.pg + 52}">Página ${s.pg} del diccionario</a>, con definición y ejemplos.</p>
      <nav class="vecinas" aria-label="Otras señas del tema">${k ? `<a href="#sena-${grupo[k - 1].id}">Anterior: ${esc(grupo[k - 1].p)}</a>` : '<span></span>'}${k < grupo.length - 1 ? `<a href="#sena-${grupo[k + 1].id}">Siguiente: ${esc(grupo[k + 1].p)}</a>` : ''}</nav>
    </div></section>`;
  hidratar(main);
  const g = main.querySelector('#guardar');
  g.addEventListener('click', () => { const si = estado.alternar(s.id); g.textContent = si ? 'Guardada' : 'Guardar'; g.setAttribute('aria-pressed', si); avisar(si ? 'Está en Diccionario, en «Mis señas guardadas».' : 'Se quitó de tus guardadas.'); });
  const b = main.querySelector('#cam'), v = main.querySelector('#espejo'), nota = main.querySelector('#nota-cam');
  b.addEventListener('click', async () => {
    if (camara) { apagarCamara(); v.hidden = true; b.textContent = 'Practicar con mi cámara'; return; }
    try {
      const flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      if (!v.isConnected) { flujo.getTracks().forEach((p) => p.stop()); return; }
      camara = flujo; v.srcObject = flujo; v.hidden = false; await v.play(); b.textContent = 'Apagar la cámara';
    } catch {
      nota.textContent = 'No se pudo abrir la cámara. Revisa el permiso del navegador, o practica frente a un espejo.';
    }
  });
}

export function abecedario(main) {
  main.innerHTML = `<section class="banda turquesa"><h1>Alfabeto manual</h1><p>Se usa para nombres propios y palabras que no tienen seña. Las flechas indican movimiento.</p></section>
    <section class="banda"><div class="abc">${[...'abcdefghijklmnñopqrstuvwxyz'].map((l) => `<figure>${mano(l)}<figcaption>${l.toUpperCase()}</figcaption></figure>`).join('')}</div>
    <h2>Leer el deletreo</h2><div id="leer"></div></section>`;
  hidratar(main);
  lecturaDeletreo(main.querySelector('#leer'));
}

export function practicar(main) {
  const vistas = Object.keys(estado.fichas).filter((i) => D.porId.has(i)), pend = vencidas(estado.fichas).filter((i) => D.porId.has(i));
  main.innerHTML = `<section class="banda turquesa"><h1>Practicar</h1><p>${vistas.length ? `Has practicado ${vistas.length} ${vistas.length === 1 ? 'seña' : 'señas'}. ${pend.length ? `Hoy te toca repasar ${pend.length}.` : 'Hoy no tienes repasos pendientes.'}` : 'Lo que falles vuelve pronto. Lo que aciertes vuelve cada vez más tarde.'}</p></section>
    <section class="banda"><div id="zona" class="modos">
      <button data-m="repaso" ${pend.length ? '' : 'disabled'}><b>Repaso de hoy</b><span>${pend.length ? `${pend.length} pendientes` : 'Se llena a medida que practicas'}</span></button>
      <button data-m="tema"><b>Por tema</b><span>Diez preguntas del tema elegido</span></button>
      <button data-m="todo"><b>Sorpresa</b><span>Diez señas de todo el diccionario</span></button>
      <a href="#abecedario"><b>Leer deletreo</b><span>Reconoce palabras letra por letra</span></a>
    </div><p class="campo"><label for="tema-p">Tema para practicar</label><select id="tema-p">${D.temas.map((t) => `<option value="${t.id}">${t.nombre}</option>`).join('')}</select></p></section>`;
  const zona = main.querySelector('#zona'), campo = main.querySelector('.campo');
  zona.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    const t = main.querySelector('#tema-p').value;
    const ids = { repaso: pend.slice(0, 15), tema: D.senas.filter((s) => s.t === t).map((s) => s.id), todo: D.senas.map((s) => s.id) }[b.dataset.m];
    campo.remove(); zona.className = '';
    cuestionario(zona, { ids, cuantas: b.dataset.m === 'repaso' ? 15 : 10, volver: '#aprender' });
  }));
}

export function lengua(main) {
  const t = (i) => tarjeta(D.porId.get(i));
  const partes = [['Forma', 'Cómo está la mano. Las descripciones dicen «mano en 5» o «mano en V».', 'cinco'], ['Lugar', 'Dónde se hace: la frente, el pecho o el espacio frente al cuerpo.', 'hospital'], ['Movimiento', 'Hacia dónde va y si se repite. En las fotos lo marcan las flechas.', 'fiebre'], ['Orientación', 'Hacia dónde miran la palma y los dedos.', 'medico'], ['Cara y cuerpo', 'Cejas, boca, hombros y mirada. Cambian el sentido de la frase.', 'que-le-pasa']];
  main.innerHTML = `<section class="banda noche"><h1>Cómo funciona la LSC</h1><p>Lo mínimo para usar bien el diccionario y no señar en español.</p></section>
    <section class="banda"><h2>Cinco partes en cada seña</h2><p>Si cambias una, puedes estar diciendo otra cosa.</p>
      <div class="partes">${partes.map(([a, b, c]) => `<article><a class="lamina" href="#sena-${c}">${foto(D.porId.get(c))}</a><h3>${a}</h3><p>${b}</p></article>`).join('')}</div>
      <h2>La frase no sigue el orden del español</h2>
      <blockquote class="glosa"><b>PRO1 ENFERMO NECESITAR MÉDICO IR</b><p>Estoy enfermo, necesito ir al médico.</p><small>Diccionario, página 231. No hay artículos ni conjugaciones, y el verbo «ir» queda al final.</small></blockquote>
      <blockquote class="glosa"><b>PRO1 GUSTAR NO ODIO SENTIR</b><p>No me gusta sentir odio.</p><small>Página 193. Aquí la negación va después del verbo.</small></blockquote>
      <blockquote class="glosa"><b>ÍNDEX APRENDER PREGUNTAR QUÉ-ES-ESO (?)</b><p>La seña interrogativa cierra la frase.</p><small>Página 482. El signo (?) representa el gesto de pregunta.</small></blockquote>
      <p class="nota">Son ejemplos del diccionario, no reglas fijas: el orden varía según lo que se quiere resaltar.</p>
      <h2>El espacio también habla</h2>
      <p>Señas como «ayudar» o «decir» se dirigen hacia la persona de quien se habla. El diccionario muestra solo la forma básica de cada una.</p>
      <h2>Cómo leer una glosa</h2>
      <table><thead><tr><th>Se escribe</th><th>Significa</th></tr></thead><tbody>
      ${[['MAYÚSCULAS', 'Una seña manual'], ['PRO1, PRO2', 'Yo, tú'], ['PRO1POS', 'Mi, mío'], ['ÍNDEX', 'Señalar: él, ella, eso, allí'], ['QUÉ-ES-ESO', 'Varias palabras del español en una sola seña'], ['(x2)', 'La seña se repite'], ['//', 'Pausa'], ['(?)', 'Gesto de pregunta']].map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join('')}</tbody></table>
      <h2>Formas de la mano</h2><p>Los nombres que usan las descripciones.</p>
      <div class="abc">${['1', '4', '5', 'A', 'B', 'C', 'D', 'F', 'G', 'H', 'I', 'K', 'L', 'O', 'Q', 'R', 'T', 'U', 'V', 'W', 'Y'].map((c) => `<figure>${configuracion(c)}<figcaption>${c}</figcaption></figure>`).join('')}</div>
      <h2>Trato con la comunidad sorda</h2>
      <div class="cinco">${['sordo', 'oyente', 'hipoacusico', 'interprete', 'lengua-de-senyas'].map(t).join('')}</div>
      <p>Di «persona sorda», no «sordomudo». Para llamar su atención, mueve la mano en su campo de visión o toca suavemente su hombro. Y aprende con docentes sordos: una foto no muestra el ritmo ni la expresión de una seña.</p></section>`;
  hidratar(main);
}

export function acerca(main) {
  main.innerHTML = `<section class="banda noche"><h1>Fuentes, límites y privacidad</h1></section><section class="banda lectura">
    <h2>De dónde salen las señas</h2><p>Fotos, dibujos y descripciones provienen de: Instituto Nacional para Sordos (INSOR), Instituto Caro y Cuervo. Diccionario Básico de la Lengua de Señas Colombiana. Bogotá: Ministerio de Educación Nacional; 2006. <a href="${PDF}">Ver el PDF original</a>.</p>
    <p>Los derechos de ese contenido son de sus titulares. Esta página es independiente: no la produce ni la avala ninguna de esas entidades.</p>
    <h2>Qué debes tener presente</h2><ul><li>El diccionario recogió señas de Bogotá y el Valle. En tu región pueden ser distintas.</li><li>Se publicó en 2006: algunas señas han cambiado y faltan palabras.</li><li>Una foto con flechas no reemplaza el video ni la práctica con personas sordas.</li><li>Las «señas clave» del módulo de salud son una propuesta de este material y están pendientes de validación por la comunidad sorda.</li></ul>
    <h2>Tus datos</h2><p>Tu progreso se guarda solo en este navegador. La cámara y el tablero de salud no graban ni envían nada. No hay cuentas ni rastreadores. Las letras se cargan desde Google Fonts.</p>
    <p><button class="boton claro" id="borrar">Borrar mi progreso</button></p></section>`;
  const b = main.querySelector('#borrar');
  b.addEventListener('click', () => {
    if (b.dataset.seguro) { estado.borrar(); b.textContent = 'Progreso borrado'; b.disabled = true; } else { b.dataset.seguro = 1; b.textContent = 'Toca otra vez para confirmar'; }
  });
}
