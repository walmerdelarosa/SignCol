#!/usr/bin/env python3
"""Genera datos/senas.json y las imágenes de img/ a partir del PDF del
Diccionario Básico de la Lengua de Señas Colombiana (INSOR e Instituto Caro y
Cuervo, 2006).

Uso:
    pip install pymupdf pillow
    python herramientas/extraer.py ruta/al/Diccionario-lengua-de-senas.pdf
"""
import io
import json
import re
import sys
import unicodedata
from pathlib import Path

import pymupdf
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
DESFASE = 52            # página del PDF = página impresa + 52
PRIMERA, ULTIMA = 5, 547
PPP = 150               # resolución nativa de las fotos del PDF

# Página impresa en la que empieza cada tema, según el índice general.
TEMAS = [
    (5, "ser-humano", "Personas y pronombres"), (17, "cuerpo", "Cuerpo humano"),
    (31, "fisiologia", "Fisiología"), (43, "frutas-verduras", "Frutas y verduras"),
    (57, "comidas", "Comidas y bebidas"), (79, "vestuario", "Vestuario"),
    (95, "aseo", "Aseo personal"), (103, "salud", "Salud"),
    (115, "inteligencia", "Inteligencia"), (125, "espacio", "Espacio"),
    (131, "dias", "Días de la semana"), (135, "meses", "Meses del año"),
    (141, "tiempo", "Expresiones de tiempo"), (155, "numeros", "Números"),
    (165, "cantidad", "Expresiones de cantidad"),
    (169, "sentimientos", "Características y sentimientos"),
    (205, "familia", "Familia y relaciones"), (219, "profesiones", "Profesiones y oficios"),
    (239, "acciones", "Acciones y distracciones"), (271, "deportes", "Deportes"),
    (283, "ciudad", "Ciudad"), (307, "transporte", "Transporte"),
    (319, "tecnologia", "Tecnología"), (327, "hogar", "Hogar y vivienda"),
    (369, "gobierno", "Gobierno y comercio"), (395, "educacion", "Entorno educativo"),
    (415, "utiles", "Útiles escolares"), (425, "religion", "Religión"),
    (433, "sanciones", "Sanciones sociales y vicios"),
    (443, "comunicacion", "Comunicación"), (463, "cultura-sorda", "Cultura sorda"),
    (473, "calificar", "Calificar"), (479, "preguntas", "Preguntas"),
    (485, "cortesia", "Fórmulas de cortesía"), (495, "naturaleza", "Naturaleza"),
    (505, "animales", "Animales"), (523, "geografia", "Geografía"),
    (531, "cualidades", "Cualidades de objetos"), (543, "colores", "Colores"),
]
CATEGORIA = re.compile(r"(\d\.? ?)?(n|adj|v|adv|loc|interj|pron|prep|conj|art)\. ")
# Rótulos que se leen mejor que la transformación automática de la glosa.
ROTULOS = {
    "ÉL-ELLA": "Él / ella", "ELLAS-ELLOS": "Ellas / ellos", "EXÁMEN-MÉDICO": "Examen médico",
    "AGRADECER/DECIR GRACIAS/GRACIAS A": "Gracias / agradecer", "ESTADOS-UNIDOS": "Estados Unidos",
    "INSOR": "INSOR", "FENASCOL": "FENASCOL", "ASORVAL": "ASORVAL", "CASETE-VHS": "Casete VHS",
    "SOCIEDAD DE SORDOS DE BOGOTÁ": "Sociedad de Sordos de Bogotá", "SEMANA-SANTA": "Semana Santa",
    "INSTITUTO DE CIEGOS Y SORDOS": "Instituto de Ciegos y Sordos", "TRANSMILENIO": "TransMilenio",
    "DECIR-HOLA": "Hola", "DECIR-ADIÓS": "Adiós", "ORIENTE": "Oriente (este)", "OCCIDENTE": "Occidente (oeste)",
}
INICIO = re.compile(
    r"(?:(?<=[.!?] )|^)(?:\([^)]{3,90}\)\s*)?(?:\d\.\s*)?(?:\([^)]{3,90}\)\s*)?"
    r"(?:(?:La|Las|Una|Los|El|Con)\s+(?:\w+\s+){0,2}?"
    r"(?:mano|manos|brazo|brazos|dedo|dedos|índice|pulgar|palma|yema|puño|puños|mejilla|cabeza|cuerpo)\b"
    r"|(?:\d\.\s*)?Se (?:realiza|deletrea)\b)")


def sin_tildes(t):
    t = t.replace("ñ", "n~").replace("Ñ", "N~")
    t = "".join(c for c in unicodedata.normalize("NFD", t) if unicodedata.category(c) != "Mn")
    return t.replace("n~", "ñ").replace("N~", "Ñ")


def identificador(t):
    t = sin_tildes(t).lower().replace("ñ", "ny")
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def palabra_legible(t):
    """FIEBRE -> Fiebre; ¿QUÉ-LE-PASA? -> ¿Qué le pasa?"""
    t = re.sub(r"[-–]", " ", t).replace(" /", "/").replace("/ ", "/").lower()
    t = re.sub(r"\s*/\s*", " / ", t).strip()
    return re.sub(r"[a-záéíóúñ]", lambda m: m.group().upper(), t, count=1)


def limpiar(t):
    t = re.sub(r"\s+", " ", t).replace("‘", "'").replace("’", "'")
    return re.sub(r"\s+([.,;:])", r"\1", t).strip()


def solo_seña(texto):
    """Conserva la instrucción de la seña y descarta restos de la definición."""
    m = INICIO.search(texto)
    texto = texto[m.start():] if m else texto
    return re.sub(r"^\D{0,8}(?=(?:La|Las) mano)", "", texto)


def tema_de(pagina):
    return [t for t in TEMAS if t[0] <= pagina][-1][1]


class Lector:
    def __init__(self, ruta):
        self.doc = pymupdf.open(ruta)
        self._oscura = {}

    def es_foto(self, xref):
        """Las sombras decorativas son claras; las fotos tienen negros."""
        if xref not in self._oscura:
            p = pymupdf.Pixmap(self.doc, xref)
            if p.colorspace is None or p.colorspace.n > 1:
                p = pymupdf.Pixmap(pymupdf.csGRAY, p)
            v = sorted(p.samples[:: p.n])
            self._oscura[xref] = v[len(v) // 50] < 110
        return self._oscura[xref]

    def quitar_sombras(self, pagina):
        for i in pagina.get_image_info(xrefs=True):
            if i["xref"] and not self.es_foto(i["xref"]):
                try:
                    pagina.delete_image(i["xref"])
                except ValueError:
                    pass

    def renglones(self, pagina):
        brutos = []
        for b in pagina.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                sp = [s for s in l["spans"] if s["text"].strip()]
                y0, y1 = l["bbox"][1], l["bbox"][3]
                if not sp or y1 > 752 or y1 < 62 or (y0 < 76 and sp[0]["size"] < 10.5):
                    continue
                brutos.append({"b": l["bbox"], "sp": sp, "t": "".join(s["text"] for s in l["spans"])})
        brutos.sort(key=lambda l: (round(l["b"][3]), l["b"][0]))
        salida = []
        for l in brutos:
            if salida and abs(salida[-1]["b"][3] - l["b"][3]) < 4:
                a = salida[-1]
                a["sp"] = a["sp"] + l["sp"]
                a["t"] += l["t"] if a["t"].endswith(" ") else " " + l["t"]
                p, q = a["b"], l["b"]
                a["b"] = (min(p[0], q[0]), min(p[1], q[1]), max(p[2], q[2]), max(p[3], q[3]))
            else:
                salida.append(l)
        return salida

    def fotos(self, pagina):
        cajas = [pymupdf.Rect(i["bbox"]) for i in pagina.get_image_info(xrefs=True) if self.es_foto(i["xref"])]
        grupos = []
        for c in (c for c in cajas if c.width > 25 and c.height > 25):
            while True:
                vecinos = [g for g in grupos if g.intersects(c + (-6, -1, 6, 1))]
                if not vecinos:
                    break
                for g in vecinos:
                    c |= g
                    grupos.remove(g)
            grupos.append(c)
        return grupos

    def entradas(self, impresa):
        pagina = self.doc[impresa + DESFASE - 1]
        reng = self.renglones(pagina)
        lista, actual = [], None
        for k, l in enumerate(reng):
            t, sp = l["t"].strip(), l["sp"][0]
            sig = reng[k + 1]["t"].strip() if k + 1 < len(reng) else ""
            mayus = t.upper() == t and re.search("[A-ZÁÉÍÓÚÑ]", t)
            abre = mayus and CATEGORIA.match(sig)
            if sp["size"] > 11.8 and not abre:
                continue
            negrita = all("Bold" in s["font"] for s in l["sp"]) and round(sp["size"]) == 11
            if mayus and (abre or (negrita and not (actual and "MÚSICA" in actual["t"]))):
                if actual and not actual["l"]:
                    actual["t"] += " " + t
                    continue
                actual = {"t": t, "l": [], "b": pymupdf.Rect(l["b"]), "f": []}
                lista.append(actual)
            elif actual:
                actual["l"].append(l)
                actual["b"] |= pymupdf.Rect(l["b"])
        for f in self.fotos(pagina):
            mejor = None
            for e in lista:
                b = e["b"]
                solape = min(b.y1, f.y1) - max(b.y0, f.y0)
                al_lado = f.x0 > b.x1 - 25 or f.x1 < b.x0 + 25
                if al_lado and solape > 15 and (mejor is None or solape > mejor[0]):
                    mejor = (solape, e)
            if mejor is None:
                encima = [e for e in lista if e["b"].y1 <= f.y0 + 25] or \
                         [e for e in lista if e["b"].y0 < f.y0]
                if encima:
                    mejor = (0, max(encima, key=lambda e: e["b"].y1))
            if mejor:
                mejor[1]["f"].append(f)
        return pagina, lista


def instruccion(renglones):
    """Texto posterior al último ejemplo (los ejemplos van en cursiva)."""
    ultimo = -1
    for k, l in enumerate(renglones):
        cursiva = sum(len(s["text"]) for s in l["sp"] if "Italic" in s["font"])
        if cursiva > 5 and cursiva > 0.8 * len(l["t"].strip()):
            ultimo = k
    return solo_seña(limpiar(" ".join(l["t"].strip() for l in renglones[ultimo + 1:])))


def recortar(pagina, caja, destino, margen=1):
    for d in pagina.get_drawings():        # flechas de movimiento
        r = d["rect"]
        if r.y1 < 76:                      # filete del encabezado
            continue
        if r.width < 200 and r.height < 200 and r.intersects(caja) and (r.width > 2 or r.height > 2):
            caja = caja | (r & (caja + (-14, -14, 14, 14)))
    pix = pagina.get_pixmap(dpi=PPP, clip=caja + (-margen, -margen, margen, margen), colorspace=pymupdf.csGRAY)
    img = Image.open(io.BytesIO(pix.tobytes("png")))
    img = img.point([255 if v > 246 else max(0, round((v - 62) * 255 / 190)) if v < 252 else 255 for v in range(256)])
    img = sin_filetes(img)
    img.save(destino, "WEBP", quality=72, method=6)
    return img.size


def sin_filetes(img):
    """Borra líneas horizontales sueltas que quedan del diseño de la página."""
    w, h = img.size
    px = img.load()
    llenas = [sum(px[x, y] < 245 for x in range(w)) / w for y in range(h)]
    for y in range(h // 4):
        if llenas[y] > 0.75 and llenas[max(0, y - 5)] < 0.2 and llenas[y + 6] < 0.4:
            for k in range(max(0, y - 2), y + 3):
                for x in range(w):
                    px[x, k] = 255
    return img


# Recortes del Anexo 3 (alfabeto manual, p. 573) en fracciones de página.
FILAS_ALFABETO = [
    ("ABCD", [(.268, .36), (.41, .485), (.535, .62), (.675, .75)], (.148, .243)),
    ("EFGH", [(.27, .36), (.405, .48), (.532, .625), (.655, .775)], (.268, .37)),
    ("IJKL", [(.265, .35), (.387, .495), (.535, .615), (.67, .775)], (.39, .485)),
    ("MNÑO", [(.265, .35), (.405, .49), (.54, .625), (.675, .755)], (.515, .602)),
    ("PQRS", [(.258, .372), (.405, .487), (.535, .605), (.64, .752)], (.61, .7)),
    ("TUVW", [(.278, .345), (.408, .475), (.53, .605), (.665, .74)], (.71, .802)),
    ("XYZ", [(.345, .42), (.46, .57), (.612, .727)], (.82, .907)),
]


def sin_restos(img):
    """Borra puntos sueltos y restos de la letra impresa en el borde izquierdo."""
    px, (w, h) = img.load(), img.size
    vistos = set()
    for x0 in range(w):
        for y0 in range(h):
            if (x0, y0) in vistos or px[x0, y0] > 170:
                continue
            pila, comp = [(x0, y0)], []
            vistos.add((x0, y0))
            while pila:
                x, y = pila.pop()
                comp.append((x, y))
                for q in ((x + a, y + b) for a in (-1, 0, 1) for b in (-1, 0, 1)):
                    if 0 <= q[0] < w and 0 <= q[1] < h and q not in vistos and px[q] <= 170:
                        vistos.add(q)
                        pila.append(q)
            ancho = max(p[0] for p in comp) - min(p[0] for p in comp)
            if len(comp) < 25 or (min(p[0] for p in comp) < 8 and ancho < w * 0.12):
                for x, y in comp:
                    for a in (-1, 0, 1):
                        for b in (-1, 0, 1):
                            if 0 <= x + a < w and 0 <= y + b < h:
                                px[x + a, y + b] = 255
    caja = img.point(lambda v: 255 if v < 170 else 0).getbbox()
    return img.crop(caja) if caja else img


def alfabeto(doc, carpeta):
    carpeta.mkdir(parents=True, exist_ok=True)
    pag = doc[573 + DESFASE - 1]
    w, h = pag.rect.width, pag.rect.height
    for letras, xs, (y0, y1) in FILAS_ALFABETO:
        for letra, (x0, x1) in zip(letras, xs):
            pix = pag.get_pixmap(dpi=200, clip=pymupdf.Rect(x0 * w, y0 * h, x1 * w, y1 * h), colorspace=pymupdf.csGRAY)
            img = Image.open(io.BytesIO(pix.tobytes("png")))
            img = sin_restos(img)
            lienzo = Image.new("L", (270, 230), 255)
            img.thumbnail((262, 222))
            lienzo.paste(img, ((270 - img.width) // 2, (230 - img.height) // 2))
            lienzo = lienzo.point(lambda v: 255 if v > 205 else v)
            nombre = "ny" if letra == "Ñ" else letra.lower()
            lienzo.save(carpeta / f"{nombre}.webp", "WEBP", quality=80, method=6)


def configuraciones(doc, carpeta):
    """Tabla de configuraciones manuales (notas preliminares, pp. LI-LII)."""
    carpeta.mkdir(parents=True, exist_ok=True)
    lista = []
    for n in (50, 51):
        pag = doc[n]
        rotulos = []
        for b in pag.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                t = "".join(s["text"] for s in l["spans"]).strip()
                rotulos += [(m.group(1), pymupdf.Rect(l["bbox"])) for m in [re.match(r"Mano en\s+(\S+)$", t)] if m]
        for i in pag.get_image_info(xrefs=True):
            caja = pymupdf.Rect(i["bbox"])
            if not 20 < caja.width < 90:
                continue
            cx = (caja.x0 + caja.x1) / 2
            cerca = [r for r in rotulos if abs((r[1].x0 + r[1].x1) / 2 - cx) < 32 and -14 < caja.y0 - r[1].y1 < 30]
            if not cerca:
                print("configuración sin rótulo", n + 1, caja)
                continue
            nombre = limpiar(cerca[0][0]).replace("”", '"').replace("“", '"').replace("´", "'")
            nombre = re.sub(r"(?<=[BV35])[o°º]$", "º", nombre)      # º = dedos relajados
            archivo = nombre.lower().replace("º", "-r").replace('"', "2").replace("'", "1").replace("ø", "o-0") + ".webp"
            pix = pag.get_pixmap(dpi=PPP, clip=caja, colorspace=pymupdf.csGRAY)
            Image.open(io.BytesIO(pix.tobytes("png"))).point(lambda v: 255 if v > 235 else v).save(
                carpeta / archivo, "WEBP", quality=80, method=6)
            lista.append([nombre, archivo])
    return lista


def main(ruta):
    lector = Lector(ruta)
    carpeta = RAIZ / "img" / "senas"
    carpeta.mkdir(parents=True, exist_ok=True)
    for viejo in carpeta.glob("*.webp"):
        viejo.unlink()
    senas, usados = [], set()
    for impresa in range(PRIMERA, ULTIMA + 1):
        pagina, lista = lector.entradas(impresa)
        for e in lista:
            tema = tema_de(impresa)
            ident = identificador(e["t"])
            if ident in usados:
                ident += "-" + tema
            if ident in usados:
                ident += "-2"
            usados.add(ident)
            lector.quitar_sombras(pagina)
            fotos = []
            for n, caja in enumerate(sorted(e["f"], key=lambda r: (round(r.y0 / 40), r.x0)), 1):
                nombre = ident + (f"-{n}" if len(e["f"]) > 1 else "") + ".webp"
                fotos.append([nombre, *recortar(pagina, caja, carpeta / nombre)])
            senas.append({"id": ident, "g": re.sub(r"\s*/\s*", "/", e["t"]), "p": ROTULOS.get(e["t"]) or palabra_legible(e["t"]),
                          "t": tema, "d": instruccion(e["l"]), "pg": impresa, "f": fotos})
    alfabeto(lector.doc, RAIZ / "img" / "alfabeto")
    configs = configuraciones(lector.doc, RAIZ / "img" / "configuraciones")
    datos = {"configuraciones": configs, "temas": [{"id": i, "nombre": n} for _, i, n in TEMAS], "senas": senas}
    (RAIZ / "datos").mkdir(exist_ok=True)
    (RAIZ / "datos" / "senas.json").write_text(json.dumps(datos, ensure_ascii=False, separators=(",", ":")), "utf-8")
    sin_foto = [s["g"] for s in senas if not s["f"]]
    print(f"{len(senas)} señas, {sum(len(s['f']) for s in senas)} imágenes. Sin foto: {sin_foto or 'ninguna'}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
