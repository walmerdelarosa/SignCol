// Cuestionario, tarjetas y lectura de deletreo.
import { esc, crearPreguntas, barajar, letras, normalizar } from './nucleo.js';
import { D, fotos, foto, mano, hidratar } from './datos.js';
import { estado } from './estado.js';

export function cuestionario(caja, { ids, cuantas = 8, alTerminar, volver }) {
  const lista = crearPreguntas(ids, D.porId, D.senas, cuantas);
  let i = 0, aciertos = 0;
  const falladas = [];
  const pintar = () => {
    if (i === lista.length) return fin();
    const { sena, tipo, opciones } = lista[i];
    const porFoto = tipo === 'elegir-palabra';
    caja.innerHTML = `
      <div class="prueba">
        <p class="cuenta">Pregunta ${i + 1} de ${lista.length}</p>
        <div class="avance"><i style="width:${(i / lista.length) * 100}%"></i></div>
        <h2 tabindex="-1">${porFoto ? '¿Qué significa esta seña?' : `¿Cuál es la seña de «${esc(sena.p)}»?`}</h2>
        ${porFoto ? `<div class="lamina">${fotos(sena, 'Seña por identificar')}</div>` : ''}
        <div class="${porFoto ? 'opciones' : 'opciones con-foto'}">
          ${opciones.map((o, n) => `<button data-id="${o.id}" ${porFoto ? '' : `aria-label="Opción ${n + 1}"`}>${porFoto ? esc(o.p) : foto(o, 0, `Opción ${n + 1}`)}</button>`).join('')}
        </div>
        <div class="respuesta" role="status"></div>
      </div>`;
    hidratar(caja);
    caja.querySelector('h2').focus({ preventScroll: true });
    if (caja.getBoundingClientRect().top < 60 || i === 0) caja.scrollIntoView();
    const botones = [...caja.querySelectorAll('.opciones button')];
    botones.forEach((b) => b.addEventListener('click', () => {
      const bien = b.dataset.id === sena.id;
      botones.forEach((x) => {
        x.disabled = true;
        if (x.dataset.id === sena.id) x.classList.add('bien');
      });
      if (bien) aciertos++; else { b.classList.add('mal'); falladas.push(sena); }
      estado.responder(sena.id, bien);
      const r = caja.querySelector('.respuesta');
      r.innerHTML = `<p><strong>${bien ? 'Correcto.' : `Era «${esc(sena.p)}».`}</strong> ${esc(sena.d)}</p>
        <button class="boton" id="seguir">${i + 1 === lista.length ? 'Ver resultado' : 'Siguiente'}</button>`;
      const s = r.querySelector('#seguir');
      s.addEventListener('click', () => { i++; pintar(); });
      s.focus();
    }));
  };
  const fin = () => {
    const p = Math.round((aciertos / lista.length) * 100);
    alTerminar?.(p);
    caja.innerHTML = `
      <div class="prueba resultado">
        <h2 tabindex="-1">Acertaste ${aciertos} de ${lista.length}</h2>
        <p>${falladas.length ? 'Estas vuelven hoy a tu repaso:' : 'Volverán a tu repaso en unos días, para que no se olviden.'}</p>
        ${falladas.length ? `<div class="rejilla">${falladas.map(tarjeta).join('')}</div>` : ''}
        <p class="acciones"><button class="boton" id="otra">Intentar de nuevo</button>${volver ? `<a class="boton claro" href="${volver}">Volver</a>` : ''}</p>
      </div>`;
    hidratar(caja);
    caja.querySelector('h2').focus();
    caja.querySelector('#otra').addEventListener('click', () => cuestionario(caja, { ids, cuantas, alTerminar, volver }));
  };
  pintar();
}

export const tarjeta = (s) => `<a class="sena" href="#sena-${s.id}"><span class="lamina">${foto(s, 0, '')}</span><b>${esc(s.p)}</b></a>`;

export function tarjetas(caja, ids, alFinal) {
  let i = 0;
  const pintar = () => {
    const s = D.porId.get(ids[i]);
    caja.innerHTML = `
      <div class="estudio">
        <div class="lamina grande-lamina">${fotos(s)}</div>
        <div class="texto">
          <p class="cuenta">${i + 1} de ${ids.length}</p>
          <h2 tabindex="-1">${esc(s.p)}</h2>
          <p>${esc(s.d)}</p>
          <p class="acciones">
            <button class="boton claro" id="ant" ${i ? '' : 'disabled'}>Anterior</button>
            <button class="boton" id="sig">${i + 1 === ids.length ? 'Ponerme a prueba' : 'Siguiente'}</button>
          </p>
          <p><a href="#sena-${s.id}">Ver ficha y practicar frente a la cámara</a></p>
        </div>
      </div>`;
    hidratar(caja);
    caja.querySelector('#ant').addEventListener('click', () => { i--; pintar(); });
    caja.querySelector('#sig').addEventListener('click', () => { if (++i === ids.length) alFinal(); else { pintar(); caja.querySelector('h2').focus({ preventScroll: true }); } });
  };
  pintar();
}

export function lecturaDeletreo(caja) {
  const cortas = [...new Set(D.senas.map((s) => s.p).filter((p) => /^[A-Za-zÁÉÍÓÚÑáéíóúñ]{3,7}$/.test(p)))];
  let palabra, reloj, pausa = 1100;
  caja.innerHTML = `
    <div class="deletreo-leer">
      <div class="lamina una" aria-live="off"></div>
      <div>
        <h2>¿Qué palabra se deletreó?</h2>
        <p class="acciones"><button class="boton" id="ver">Ver la palabra</button><button class="boton claro" id="cambiar">Otra palabra</button></p>
        <label for="ritmo">Velocidad</label>
        <input id="ritmo" type="range" min="400" max="1800" step="100" value="1100" style="direction:rtl">
        <form id="f-leer"><label for="leida">Tu respuesta</label><div class="fila"><input id="leida" type="text" autocomplete="off" autocapitalize="none" spellcheck="false"><button class="boton">Comprobar</button></div></form>
        <p id="dice" role="status"></p>
      </div>
    </div>`;
  const cuadro = caja.querySelector('.una'), dice = caja.querySelector('#dice'), campo = caja.querySelector('#leida');
  const nueva = () => { palabra = barajar(cortas)[0]; dice.textContent = ''; campo.value = ''; mostrar(); };
  const mostrar = () => {
    clearInterval(reloj);
    const l = letras(palabra);
    let k = 0;
    const paso = () => {
      if (!caja.isConnected || k === l.length) { clearInterval(reloj); cuadro.innerHTML = '<span>Fin de la palabra</span>'; return; }
      cuadro.innerHTML = mano(l[k++]);
      cuadro.querySelector('img').alt = 'Letra por identificar';
      cuadro.querySelector('img').removeAttribute('loading');
      hidratar(cuadro);
    };
    paso();
    reloj = setInterval(paso, pausa);
  };
  caja.querySelector('#ver').addEventListener('click', mostrar);
  caja.querySelector('#cambiar').addEventListener('click', nueva);
  caja.querySelector('#ritmo').addEventListener('input', (e) => { pausa = +e.target.value; });
  caja.querySelector('#f-leer').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!campo.value.trim()) return;
    dice.textContent = normalizar(campo.value) === normalizar(palabra)
      ? `Correcto: era «${palabra}».` : 'Todavía no. Mírala otra vez, más despacio si hace falta.';
  });
  nueva();
}
