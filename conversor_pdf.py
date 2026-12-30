# CONVERSOR DE PDF de Marto (licencia MIT, Copyright (c) 2026 Marto)
#
#   NO TIENES QUE CAMBIAR NADA DE ESTE CÓDIGO.
#
#   1. Guarda este archivo en una carpeta.
#   2. Mete tus fotos o tu PDF en esa misma carpeta.
#   3. Haz doble clic aquí y escribe el número de lo que quieres hacer.
#
#   El resultado sale en la carpeta "convertidas". Tus archivos no se tocan.

import re, subprocess, sys
from pathlib import Path

# Si faltan las piezas que entienden de imágenes y de PDF, se instalan solas la primera vez.
try:
    from PIL import Image, ImageOps
    import pypdfium2
except ImportError:
    print("Preparando el conversor (solo la primera vez, necesita internet)...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "pillow", "pypdfium2"])
    from PIL import Image, ImageOps
    import pypdfium2

# Pregunta qué quieres hacer.
print("\n¿Qué quieres hacer?\n")
print("   1 = Juntar mis fotos en un PDF")
print("   2 = Sacar las páginas de un PDF como JPG")
print("   3 = Sacar las páginas de un PDF como PNG")
print("   4 = Unir varios PDF en uno")
print("   5 = Dividir: sacar solo las páginas que quieras de un PDF")
opcion = ""
while opcion not in ("1", "2", "3", "4", "5"):
    opcion = input("\nEscribe un número y pulsa Intro: ").strip()

carpeta = Path(__file__).resolve().parent
salida = carpeta / "convertidas"


# Busca archivos en esta carpeta, ordenados por nombre (foto2 va antes que foto10).
def busca(*tipos):
    archivos = [f for f in carpeta.iterdir() if f.suffix.lower() in tipos]
    return sorted(archivos, key=lambda f: [(0, int(t), "") if t.isdecimal() else (1, 0, t)
                                           for t in re.split(r"(\d+)", f.name.lower()) if t])


# Da un nombre que no exista todavía, para no borrar nunca nada anterior.
def libre(nombre, final=""):
    salida.mkdir(exist_ok=True)
    nueva, n = salida / f"{nombre}{final}", 2
    while nueva.exists():
        nueva, n = salida / f"{nombre} ({n}){final}", n + 1
    return nueva


# Pone una foto derecha, con fondo blanco y centrada en una hoja A4.
def hoja(foto):
    img = ImageOps.exif_transpose(Image.open(foto)).convert("RGBA")
    img = Image.alpha_composite(Image.new("RGBA", img.size, "white"), img).convert("RGB")
    a4 = (1654, 2339) if img.height >= img.width else (2339, 1654)     # A4 a 200 puntos por pulgada
    img = ImageOps.contain(img, (a4[0] - 130, a4[1] - 130))
    pagina = Image.new("RGB", a4, "white")
    pagina.paste(img, ((a4[0] - img.width) // 2, (a4[1] - img.height) // 2))
    return pagina


# Abre un PDF y, si tiene contraseña, te la pide.
def abre(archivo):
    clave = None
    while True:
        try:
            return pypdfium2.PdfDocument(archivo, password=clave)
        except pypdfium2.PdfiumError as error:
            if "password" not in str(error).lower():
                raise
            clave = input(f"\n{archivo.name} tiene contraseña. Escríbela (o pulsa Intro para saltarlo): ")
            if not clave:
                raise RuntimeError("hace falta la contraseña")


# Entiende "1-3, 5". Vuelve a preguntar si algo no cuadra con las páginas que hay.
def pregunta_paginas(nombre, total):
    while True:
        texto = input(f"\n{nombre} tiene {total} páginas. ¿Cuáles quieres? Por ejemplo 1-3, 5 (Intro para saltarlo): ")
        elegidas = set()
        try:
            for trozo in re.sub(r"\s*-\s*", "-", texto).replace(",", " ").split():
                extremos = sorted(int(n) for n in trozo.split("-"))
                elegidas.update(range(extremos[0], extremos[-1] + 1))
        except ValueError:
            elegidas = {0}
        if all(1 <= n <= total for n in elegidas):
            return sorted(elegidas)
        print(f"Escribe números del 1 al {total}.")


if opcion == "1":
    fotos = busca(".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tif", ".tiff")
    paginas = []
    for foto in fotos:
        try:
            paginas.append(hoja(foto))
            print(f"Página {len(paginas)}:", foto.name)
        except Exception as error:
            print("No se pudo con", foto.name, "->", error)
    if paginas:
        nuevo = libre("fotos", ".pdf")
        paginas[0].save(nuevo, save_all=True, append_images=paginas[1:], resolution=200, quality=90)
        print("\nListo:", nuevo.name)
    elif not fotos:
        print("\nNo hay fotos. Mételas en esta carpeta:", carpeta)
elif opcion == "4":
    pdfs = busca(".pdf")
    if len(pdfs) < 2:
        print("\nHacen falta al menos dos PDF. Mételos en esta carpeta:", carpeta)
    else:
        unido = pypdfium2.PdfDocument.new()
        try:
            for archivo in pdfs:
                unido.import_pages(abre(archivo))
                print("Añadido:", archivo.name)
            nuevo = libre("unido", ".pdf")
            unido.save(nuevo)
            print("\nListo:", nuevo.name)
        except Exception as error:                                     # mejor ninguno que uno al que le falte algo
            print("No se han unido, porque falló", archivo.name, "->", error)
elif opcion == "5":
    pdfs = busca(".pdf")
    if not pdfs:
        print("\nNo hay ningún PDF. Mételo en esta carpeta:", carpeta)
    for archivo in pdfs:
        try:
            documento = abre(archivo)
            elegidas = pregunta_paginas(archivo.name, len(documento))
            if elegidas:
                parte = pypdfium2.PdfDocument.new()
                parte.import_pages(documento, [n - 1 for n in elegidas])
                nuevo = libre(f"{archivo.stem}-paginas", ".pdf")
                parte.save(nuevo)
                print("Listo:", nuevo.name)
        except Exception as error:
            print("No se pudo con", archivo.name, "->", error)
else:
    formato = "jpg" if opcion == "2" else "png"
    pdfs = busca(".pdf")
    if not pdfs:
        print("\nNo hay ningún PDF. Mételo en esta carpeta:", carpeta)
    for archivo in pdfs:
        try:
            documento = abre(archivo)
            destino = libre(archivo.stem)                              # una carpeta para cada PDF
            destino.mkdir()
            total = len(documento)
            for i in range(total):
                img = documento[i].render(scale=200 / 72).to_pil().convert("RGB")
                img.save(destino / f"{archivo.stem}-{i + 1:0{len(str(total))}d}.{formato}", quality=90)
                print(f"{archivo.name}: página {i + 1} de {total}")
        except Exception as error:
            print("No se pudo con", archivo.name, "->", error)

input("\nTerminado. Pulsa Intro para cerrar.")

# by Marto for people
