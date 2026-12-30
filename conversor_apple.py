# CONVERSOR DE FOTOS Y VÍDEOS DE APPLE de Marto (licencia MIT, Copyright (c) 2026 Marto)
#
#   NO TIENES QUE CAMBIAR NADA DE ESTE CÓDIGO.
#
#   1. Guarda este archivo en una carpeta.
#   2. Mete tus fotos (HEIC) y tus vídeos (MOV) en esa misma carpeta.
#   3. Haz doble clic aquí y escribe el número de lo que quieres.
#
#   Las copias salen en la carpeta "convertidas". Tus archivos no se tocan.

import io, subprocess, sys
from pathlib import Path

# Si faltan las piezas que entienden de fotos y vídeos de Apple, se instalan solas la primera vez.
try:
    from PIL import Image, ImageCms, ImageOps
    import pillow_heif, imageio_ffmpeg
except ImportError:
    print("Preparando el conversor (solo la primera vez, necesita internet)...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "pillow", "pillow-heif", "imageio-ffmpeg"])
    from PIL import Image, ImageCms, ImageOps
    import pillow_heif, imageio_ffmpeg
pillow_heif.register_heif_opener()
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()

# Pregunta a qué formato quieres pasar las fotos.
print("\nLos vídeos salen siempre en MP4. ¿Cómo quieres las fotos?\n")
print("   1 = JPG")
print("   2 = PNG")
opcion = ""
while opcion not in ("1", "2"):
    opcion = input("\nEscribe un número y pulsa Intro: ").strip()
formato = "jpg" if opcion == "1" else "png"

carpeta = Path(__file__).resolve().parent
salida = carpeta / "convertidas"


# Da un nombre que no exista todavía, para no borrar nunca nada anterior.
def libre(nombre, final):
    salida.mkdir(exist_ok=True)
    nueva, n = salida / f"{nombre}{final}", 2
    while nueva.exists():
        nueva, n = salida / f"{nombre} ({n}){final}", n + 1
    return nueva


# Abre la foto, la endereza y pasa sus colores a los normales (sRGB).
def convierte_foto(foto):
    img = ImageOps.exif_transpose(Image.open(foto))
    perfil = img.info.get("icc_profile")
    img = img.convert("RGB")
    if perfil:
        img = ImageCms.profileToProfile(img, io.BytesIO(perfil), ImageCms.createProfile("sRGB"))
    img.info.clear()
    nueva = libre(foto.stem, "." + formato)
    img.save(nueva, quality=92)
    return nueva


# Pasa el vídeo a MP4 con H.264, que se abre en cualquier sitio.
def convierte_video(video):
    datos = subprocess.run([ffmpeg, "-hide_banner", "-i", str(video)], capture_output=True).stderr.decode("utf-8", "replace")
    if "Video: h264" in datos:                                         # ya es compatible: se copia sin perder nada
        imagen = ["-c:v", "copy"]
    else:
        filtro = "format=yuv420p"
        if "arib-std-b67" in datos or "smpte2084" in datos:            # vídeo HDR: se ajustan los colores
            filtro = ("zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,"
                      "zscale=t=bt709:m=bt709:r=tv,format=yuv420p")
        imagen = ["-vf", filtro, "-c:v", "libx264", "-preset", "fast", "-crf", "20"]
    nuevo = libre(video.stem, ".mp4")
    hecho = subprocess.run([ffmpeg, "-hide_banner", "-loglevel", "error", "-stats", "-i", str(video),
                            "-map", "0:v:0", "-map", "0:a:0?", *imagen, "-c:a", "aac", "-b:a", "192k",
                            "-map_metadata", "-1", "-movflags", "+faststart", str(nuevo)])
    if hecho.returncode:
        nuevo.unlink(missing_ok=True)
        raise RuntimeError("puede que esté dañado")
    return nuevo


archivos = sorted(f for f in carpeta.iterdir() if f.is_file())
fotos = [f for f in archivos if f.suffix.lower() in (".heic", ".heif", ".hif")]
videos = [f for f in archivos if f.suffix.lower() in (".mov", ".m4v")]
if not fotos and not videos:
    print("\nNo hay fotos HEIC ni vídeos MOV. Mételos en esta carpeta:", carpeta)

for archivo in fotos + videos:
    try:
        if archivo in videos:
            print("\nConvirtiendo", archivo.name, "(los vídeos largos tardan)...")
        nuevo = convierte_video(archivo) if archivo in videos else convierte_foto(archivo)
        print("Listo:", nuevo.name)
    except Exception as error:
        print("No se pudo con", archivo.name, "->", error)

input("\nTerminado. Pulsa Intro para cerrar.")

# by Marto for people
