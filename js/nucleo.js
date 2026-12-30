// Lógica sin interfaz: se prueba con `npm test`.

export const normalizar = (t) =>
  String(t).toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\u0001/g, 'ñ').replace(/[^a-z0-9ñ]+/g, ' ').trim();

export const esc = (t) =>
  String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const barajar = (lista, azar = Math.random) => {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Busca primero por inicio de palabra y luego por coincidencia parcial.
export function buscar(senas, texto, tema = '') {
  const q = normalizar(texto);
  const base = tema ? senas.filter((s) => s.t === tema) : senas;
  if (!q) return base;
  const puntos = (s) => {
    const p = normalizar(s.p);
    if (p === q) return 0;
    if (p.startsWith(q)) return 1;
    if (p.includes(' ' + q)) return 2;
    if (p.includes(q)) return 3;
    return 9;
  };
  return base.map((s) => [puntos(s), s]).filter(([n]) => n < 9)
    .sort((a, b) => a[0] - b[0] || a[1].p.localeCompare(b[1].p, 'es')).map(([, s]) => s);
}

// El diccionario remite a señas iguales o parecidas con «Véase …»: no sirven
// como opción equivocada porque también podrían ser correctas.
export function seConfunden(a, b) {
  if (a.id === b.id || normalizar(a.p) === normalizar(b.p)) return true;
  const par = new Set([a.id, b.id]);
  if (par.has('abajo') && par.has('aqui')) return true;
  if (par.has('salud') && par.has('sano')) return true;
  const cita = (x, y) => {
    const v = (x.d.split(/V[ée]ase/i)[1] || '');
    return v && normalizar(v).includes(normalizar(y.p));
  };
  return cita(a, b) || cita(b, a);
}

export function opciones(sena, todas, n = 4, azar = Math.random) {
  const sirve = (s) => !seConfunden(s, sena);
  const cerca = barajar(todas.filter((s) => s.t === sena.t && sirve(s)), azar);
  const lejos = barajar(todas.filter((s) => s.t !== sena.t && sirve(s)), azar);
  const elegidas = [];
  for (const s of [...cerca, ...lejos]) {
    if (elegidas.length === n - 1) break;
    if (!elegidas.some((e) => seConfunden(e, s))) elegidas.push(s);
  }
  return barajar([sena, ...elegidas], azar);
}

export function crearPreguntas(ids, porId, todas, cuantas = 8, azar = Math.random) {
  return barajar(ids, azar).slice(0, cuantas).map((id, i) => {
    const sena = porId.get(id);
    return { sena, tipo: i % 2 ? 'elegir-foto' : 'elegir-palabra', opciones: opciones(sena, todas, 4, azar) };
  });
}

// Repaso espaciado con cajas (sistema Leitner).
export const DIAS_POR_CAJA = [0, 1, 3, 7, 14, 30];
const DIA = 86400000;
export function calificar(ficha, acierto, ahora = Date.now()) {
  const caja = acierto ? Math.min((ficha?.c ?? 0) + 1, DIAS_POR_CAJA.length - 1) : 0;
  return { c: caja, v: ahora + DIAS_POR_CAJA[caja] * DIA };
}
export const vencidas = (fichas, ahora = Date.now()) =>
  Object.entries(fichas).filter(([, f]) => f.v <= ahora).sort((a, b) => a[1].v - b[1].v).map(([id]) => id);

export const letras = (texto) =>
  [...normalizar(texto).replace(/[^a-zñ ]/g, '')];

// Configuraciones manuales citadas en una descripción: «mano en 'V'».
export const manosCitadas = (d) =>
  [...new Set([...d.matchAll(/en ?'([A-ZÑ]|[1-5])'/g)].map((m) => m[1]))];

export function resumenTablero(e) {
  const l = [];
  if (e.sintomas.length) l.push('Siente: ' + e.sintomas.join(', ').toLowerCase() + '.');
  if (e.zonas.length) l.push('Le duele o le molesta: ' + e.zonas.join(', ').toLowerCase() + '.');
  if (e.dolor !== null) l.push(`Intensidad del dolor: ${e.dolor} de 10.`);
  if (e.tiempo) l.push('Desde cuándo: ' + e.tiempo.toLowerCase() + '.');
  if (e.antecedentes.length) l.push('Antecedentes: ' + e.antecedentes.join(', ').toLowerCase() + '.');
  return l.join(' ');
}
