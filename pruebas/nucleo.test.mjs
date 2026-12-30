import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import * as N from '../js/nucleo.js';

const leer = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const dic = leer('datos/senas.json'), lec = leer('datos/lecciones.json'), sal = leer('datos/salud.json');
const porId = new Map(dic.senas.map((s) => [s.id, s]));
const existe = (f) => existsSync(new URL(`../${f}`, import.meta.url));

test('RF-01: cada seña tiene palabra, instrucción, tema y foto existente', () => {
  assert.equal(dic.senas.length, 1181);
  assert.equal(porId.size, dic.senas.length, 'identificadores repetidos');
  const temas = new Set(dic.temas.map((t) => t.id));
  for (const s of dic.senas) {
    assert.ok(s.p && s.d.length > 20 && temas.has(s.t) && s.f.length, s.id);
    for (const [f] of s.f) assert.ok(existe(`img/senas/${f}`), f);
    assert.doesNotMatch(s.id, /[^a-z0-9-]/);
  }
});
test('RF-01: la búsqueda ignora tildes y mayúsculas y ordena por cercanía', () => {
  assert.equal(N.buscar(dic.senas, 'MEDICO')[0].id, 'medico');
  assert.equal(N.buscar(dic.senas, 'fiebre')[0].id, 'fiebre');
  assert.equal(N.buscar(dic.senas, 'año')[0].id, 'anyo');
  assert.equal(N.buscar(dic.senas, 'xyzxyz').length, 0);
  assert.equal(N.buscar(dic.senas, '', 'salud').length, 26);
});
test('RF-02: las lecciones usan señas que existen, sin repetir', () => {
  for (const u of lec.unidades) {
    assert.equal(new Set(u.s).size, u.s.length, u.id);
    for (const i of u.s) assert.ok(porId.has(i), `${u.id}: ${i}`);
  }
});
test('RF-03: cada pregunta tiene cuatro opciones distintas y una sola correcta', () => {
  for (let k = 0; k < 40; k++) {
    for (const q of N.crearPreguntas(dic.senas.map((s) => s.id), porId, dic.senas, 10)) {
      assert.equal(q.opciones.length, 4);
      assert.equal(q.opciones.filter((o) => o.id === q.sena.id).length, 1);
      assert.equal(new Set(q.opciones.map((o) => N.normalizar(o.p))).size, 4);
    }
  }
});
test('RF-03: no se ofrecen como opción señas idénticas', () => {
  assert.ok(N.seConfunden(porId.get('abajo'), porId.get('aqui')));
  assert.ok(N.seConfunden(porId.get('igual'), porId.get('hermano')));
});
test('RF-03: lo acertado se aleja y lo fallado vuelve hoy', () => {
  const a = N.calificar(undefined, true, 0), b = N.calificar(a, true, 0), c = N.calificar(b, false, 0);
  assert.deepEqual([a.c, b.c, c.c], [1, 2, 0]);
  assert.ok(b.v > a.v);
  assert.equal(c.v, 0);
  assert.deepEqual(N.vencidas({ x: a, y: c }, 10), ['y']);
});
test('RF-04: el módulo de salud usa señas que existen y citas válidas', () => {
  const ids = [...sal.escenas.flatMap((e) => [...e.s, ...e.claves.flatMap((k) => k.s)]), ...Object.values(sal.tablero).flat().map((x) => x[1]).filter(Boolean)];
  for (const i of ids) assert.ok(porId.has(i), i);
  const fuentes = new Set(sal.evidencia.map((e) => e.n));
  for (const g of sal.guia) for (const p of g.p) for (const n of p[2]) assert.ok(fuentes.has(n));
  for (const q of sal.prueba) assert.ok(q.o[q.c] && q.o.length === 4);
  for (const e of sal.escenas) assert.ok(e.ej.g && e.ej.e && e.ej.pg);
});
test('RF-05: el resumen del tablero solo dice lo señalado', () => {
  const v = { sintomas: [], zonas: [], dolor: null, tiempo: '', antecedentes: [] };
  assert.equal(N.resumenTablero(v), '');
  assert.equal(N.resumenTablero({ ...v, dolor: 0 }), 'Intensidad del dolor: 0 de 10.');
  assert.equal(N.resumenTablero({ ...v, sintomas: ['Fiebre', 'Tos'], tiempo: 'Ayer' }), 'Siente: fiebre, tos. Desde cuándo: ayer.');
});
test('Deletreo: hay imagen para cada letra y se respetan la ñ y las tildes', () => {
  assert.deepEqual(N.letras('Ñoño Á1'), ['ñ', 'o', 'ñ', 'o', ' ', 'a']);
  assert.equal(readdirSync(new URL('../img/alfabeto', import.meta.url)).length, 27);
});
test('Seguridad: los textos se escapan', () => {
  assert.equal(N.esc('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;');
});
