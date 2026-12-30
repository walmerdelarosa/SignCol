#!/usr/bin/env python3
"""Crea en dist/ una copia con las fotos agrupadas por tema (unas 40 en vez de
más de 1300 archivos), para alojamientos que limitan el número de archivos.
GitHub Pages no la necesita.

Uso: python herramientas/empaquetar.py
"""
import base64
import json
import shutil
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DIST = RAIZ / "dist"


def b64(ruta):
    return base64.b64encode(ruta.read_bytes()).decode()


shutil.rmtree(DIST, ignore_errors=True)
(DIST / "paquetes").mkdir(parents=True)
for carpeta in ("css", "js", "datos"):
    shutil.copytree(RAIZ / carpeta, DIST / carpeta)
grupos = {}
for s in json.loads((RAIZ / "datos/senas.json").read_text("utf-8"))["senas"]:
    for archivo, *_ in s["f"]:
        grupos.setdefault(s["t"], {})[archivo] = b64(RAIZ / "img/senas" / archivo)
for g in ("alfabeto", "configuraciones"):
    grupos[g] = {p.name: b64(p) for p in sorted((RAIZ / "img" / g).glob("*.webp"))}
for g, fotos in grupos.items():
    (DIST / "paquetes" / f"{g}.json").write_text(json.dumps(fotos), "utf-8")
html = (RAIZ / "index.html").read_text("utf-8").replace('<html lang="es-CO">', '<html lang="es-CO" data-fotos="paquetes">')
for quitar in ('<link rel="manifest" href="manifest.webmanifest">\n', '<link rel="icon" href="iconos/icono-192.png">\n',
               '<link rel="apple-touch-icon" href="iconos/icono-192.png">\n'):
    html = html.replace(quitar, "")
(DIST / "index.html").write_text(html, "utf-8")
print(f"dist/ listo: {sum(1 for p in DIST.rglob('*') if p.is_file())} archivos")
