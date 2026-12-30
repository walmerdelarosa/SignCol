import { calificar } from './nucleo.js';

const CLAVE = 'senar.v1';
const vacio = () => ({ fichas: {}, unidades: {}, guardadas: [] });
let datos = vacio();
try { datos = { ...datos, ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch { /* sin almacenamiento */ }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch { /* sigue en memoria */ } };

export const estado = {
  get fichas() { return datos.fichas; },
  get guardadas() { return datos.guardadas; },
  unidad: (id) => datos.unidades[id] || 0,
  responder(id, acierto) { datos.fichas[id] = calificar(datos.fichas[id], acierto); guardar(); },
  terminarUnidad(id, porcentaje) { datos.unidades[id] = Math.max(datos.unidades[id] || 0, porcentaje); guardar(); },
  alternar(id) {
    const i = datos.guardadas.indexOf(id);
    i < 0 ? datos.guardadas.push(id) : datos.guardadas.splice(i, 1);
    guardar();
    return i < 0;
  },
  borrar() { datos = vacio(); try { localStorage.removeItem(CLAVE); } catch { /* nada que borrar */ } },
};
