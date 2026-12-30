# CONVERSOR DE IMÁGENES de Marto (licencia MIT, Copyright (c) 2026 Marto)
#
#   NO TIENES QUE CAMBIAR NADA DE ESTE CÓDIGO.
#
#   1. Guarda este archivo en una carpeta.
#   2. Mete tus fotos en esa misma carpeta.
#   3. Haz doble clic aquí y escribe el número del formato.
#
#   Las fotos nuevas salen en la carpeta "convertidas". Las tuyas no se tocan.

import subprocess, sys
from pathlib import Path

# Si falta Pillow (la pieza que entiende de imágenes), se instala sola la primera vez.
try:
    from PIL import Image, ImageOps
except ImportError:
    print("Preparando el conversor (solo la primera vez, necesita internet)...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "pillow"])
    from PIL import Image, ImageOps

# Pregunta a qué formato quieres pasar tus fotos.
FORMATOS = ["jpg", "png", "webp", "pdf", "gif", "ico", "bmp", "tiff"]
print("\n¿A qué formato quieres convertir tus fotos?\n")
for numero, nombre in enumerate(FORMATOS, 1):
    print(f"   {numero} = {nombre.upper()}")
respuesta = ""
while respuesta not in [str(n) for n in range(1, len(FORMATOS) + 1)]:
    respuesta = input("\nEscribe un número y pulsa Intro: ").strip()
formato = FORMATOS[int(respuesta) - 1]

# Busca las fotos que hay en la misma carpeta que este archivo.
carpeta = Path(__file__).resolve().parent
salida = carpeta / "convertidas"
fotos = [f for f in carpeta.iterdir()
         if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tif", ".tiff")]
if not fotos:
    print("\nNo hay fotos. Mételas en esta carpeta:", carpeta)

# Convierte las fotos una a una.
for foto in fotos:
    try:
        salida.mkdir(exist_ok=True)
        img = ImageOps.exif_transpose(Image.open(foto)).convert("RGBA")  # abre y endereza

        if formato in ("jpg", "pdf", "bmp"):     # estos no admiten transparencia: fondo blanco
            blanco = Image.new("RGBA", img.size, "white")
            img = Image.alpha_composite(blanco, img).convert("RGB")

        opciones = {"quality": 90}
        if formato == "ico":                     # un icono es cuadrado y pequeño
            img.thumbnail((256, 256))
            cuadrado = Image.new("RGBA", (max(img.size), max(img.size)))
            cuadrado.paste(img, ((cuadrado.width - img.width) // 2, (cuadrado.height - img.height) // 2))
            img = cuadrado
            opciones["sizes"] = [img.size]

        nueva, n = salida / f"{foto.stem}.{formato}", 2
        while nueva.exists():                    # nunca borra una foto anterior
            nueva, n = salida / f"{foto.stem} ({n}).{formato}", n + 1

        img.save(nueva, **opciones)
        print("Lista:", nueva.name)
    except Exception as error:
        print("No se pudo con", foto.name, "->", error)

input("\nTerminado. Pulsa Intro para cerrar.")

# by Marto for people
