import { esc } from './nucleo.js';

const json = (r) => fetch(r).then((x) => { if (!x.ok) throw new Error(`${r}: ${x.status}`); return x.json(); });

export const D = { senas: [], porId: new Map(), temas: [], unidades: [], salud: null, configuraciones: new Map() };

export async function cargar() {
  const [a, b, c] = await Promise.all([json('datos/senas.json'), json('datos/lecciones.json'), json('datos/salud.json')]);
  D.senas = a.senas;
  D.temas = a.temas;
  D.porId = new Map(a.senas.map((s) => [s.id, s]));
  D.configuraciones = new Map(a.configuraciones);
  D.unidades = b.unidades;
  D.salud = c;
}

export const tema = (id) => D.temas.find((t) => t.id === id)?.nombre ?? '';

// Las fotos se sirven sueltas (img/…). Si <html data-fotos="paquetes">, se leen
// de paquetes/<grupo>.json, para alojamientos que limitan el número de archivos.
const enPaquetes = document.documentElement.dataset.fotos === 'paquetes';
const paquetes = new Map();
const paquete = (g) => {
  if (!paquetes.has(g)) paquetes.set(g, json(`paquetes/${g}.json`));
  return paquetes.get(g);
};

export function imagen(carpeta, archivo, alt, { grupo = carpeta, ancho = '', alto = '', pronto = false } = {}) {
  const medidas = ancho ? ` width="${ancho}" height="${alto}"` : '';
  const carga = pronto ? '' : ' loading="lazy"';
  return enPaquetes
    ? `<img data-grupo="${esc(grupo)}" data-archivo="${esc(archivo)}" alt="${esc(alt)}"${medidas}>`
    : `<img src="img/${carpeta}/${esc(archivo)}" alt="${esc(alt)}"${medidas}${carga}>`;
}

export function hidratar(raiz) {
  if (!enPaquetes) return;
  for (const img of raiz.querySelectorAll('img[data-archivo]:not([src])')) {
    paquete(img.dataset.grupo).then((p) => {
      if (p[img.dataset.archivo]) img.src = 'data:image/webp;base64,' + p[img.dataset.archivo];
    }).catch(() => { img.replaceWith('Imagen no disponible'); });
  }
}

export const foto = (s, n = 0, alt = '') =>
  imagen('senas', s.f[n][0], alt || `Seña «${s.p}»`, { grupo: s.t, ancho: s.f[n][1], alto: s.f[n][2] });
export const fotos = (s, alt = '') => s.f.map((_, i) => foto(s, i, alt)).join('');
export const mano = (letra) => imagen('alfabeto', (letra === 'ñ' ? 'ny' : letra) + '.webp', `Letra ${letra.toUpperCase()} en el alfabeto manual`, { ancho: 270, alto: 230 });
export function configuracion(c) {
  const a = D.configuraciones.get(c);
  if (a) return imagen('configuraciones', a, `Mano en ${c}`);
  return /[A-ZÑ]/.test(c) ? mano(c.toLowerCase()) : '';
}
