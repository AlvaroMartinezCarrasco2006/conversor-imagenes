# 🌙 coolventor

**Convierte tus imágenes gratis, rápido y sin subirlas a ningún sitio.**

👉 **[Úsalo aquí: coolventor.pages.dev](https://coolventor.pages.dev)**

![coolventor en modo noche](captura.png)

## Hola 👋

Buenas, soy Marto (Álvaro). Soy un joven estudiante de España apasionado por el código y por ayudar a los demás.

Hay muchísimas páginas para convertir archivos, pero casi siempre son o muy lentas, o muy malas, o directamente de pago, y no estoy de acuerdo con eso. Así que he creado este proyecto yo solo, junto a Claude, la inteligencia artificial, para ofrecer a la gente una página de conversión buena, fácil de usar y libre para todo el mundo.

## Qué puede hacer

- Convierte a **JPG, PNG, WebP, PDF, GIF, ICO, BMP y TIFF**.
- **Fotos a PDF:** junta varias fotos en un solo PDF, en el orden que quieras y en A4.
- **PDF a fotos:** saca cada página en JPG o PNG, y las descarga todas juntas en un ZIP.
- **Unir PDF:** junta varios PDF en uno solo, en el orden que quieras.
- **Dividir PDF:** quédate solo con las páginas que quieras, en un PDF o en uno por página.
- **Comprimir PDF:** haz que un PDF pese menos, para cuando una web no te deja subirlo.
- **Fotos y vídeos de Apple:** pasa HEIC a JPG o PNG, y MOV a MP4.
- Varias imágenes a la vez: arrástralas, elígelas o pégalas con Ctrl+V.
- Tus archivos **no salen de tu ordenador**: todo se hace en tu navegador.
- Modo noche y modo día.
- Funciona también sin internet: hay un código de Python para imágenes y otro para PDF.

## Cómo usarlo

### En la web
1. Entra en [coolventor.pages.dev](https://coolventor.pages.dev).
2. Elige el formato.
3. Suelta tus fotos y pulsa **Descargar**.

### Fotos a PDF y PDF a fotos
1. Entra en [coolventor.pages.dev/pdf](https://coolventor.pages.dev/pdf), o pulsa **PDF** arriba a la izquierda.
2. Suelta tus fotos o tu PDF. La página sabe qué hacer con cada cosa.
3. Pulsa **Descargar**.

### Fotos y vídeos de iPhone
1. Entra en [coolventor.pages.dev/apple](https://coolventor.pages.dev/apple), o pulsa **Apple** arriba a la izquierda.
2. Suelta tus fotos HEIC o tus vídeos MOV.
3. Pulsa **Descargar**.

### Unir y dividir PDF
1. Entra en [coolventor.pages.dev/pdf](https://coolventor.pages.dev/pdf) y pulsa **Unir PDF** o **Dividir PDF**.
2. Suelta tus PDF. Para unir, ordénalos con las flechas. Para dividir, toca las páginas que quieres o escríbelas, por ejemplo `1-3, 5`.
3. Pulsa **Descargar**.

### Comprimir PDF
1. Entra en [coolventor.pages.dev/pdf](https://coolventor.pages.dev/pdf) y pulsa **Comprimir PDF**.
2. Suelta tus PDF y elige cuánto comprimir: poco, normal o mucho.
3. Mira cuánto pesa ahora y pulsa **Descargar**.

### Sin internet, con la página (solo imágenes)
Descarga [`conversor-imagenes.html`](conversor-imagenes.html) (botón de descarga de GitHub) y ábrelo con doble clic. No hay que instalar nada.

### Sin internet, con Python
No hace falta saber programar ni cambiar nada del código.

1. Instala Python desde [python.org/downloads](https://www.python.org/downloads/).
2. Crea una carpeta y guarda dentro [`conversor.py`](conversor.py) para imágenes, [`conversor_pdf.py`](conversor_pdf.py) para PDF, o [`conversor_apple.py`](conversor_apple.py) para fotos y vídeos de Apple.
3. Mete tus fotos o tu PDF en esa misma carpeta.
4. Haz doble clic en el archivo `.py`, escribe el número de lo que quieres y pulsa Intro.

Las copias salen en la carpeta `convertidas`; tus originales no se tocan. La primera vez necesita internet porque instala solo lo que le falta (Pillow; para PDF, pypdfium2, y pikepdf si comprimes; para Apple, pillow-heif e imageio-ffmpeg). En Mac o Linux: `python3 conversor.py` o `python3 conversor_pdf.py`.

## Cosas que conviene saber

- **PDF:** en la página de imágenes sale un PDF por cada una. Para juntarlas en uno solo, usa la página de PDF.
- **Unir y dividir:** las páginas se copian tal cual, así que el texto se puede seguir seleccionando. Si el PDF llevaba firma digital, el archivo nuevo ya no la conserva como válida.
- **Comprimir:** solo se reducen las fotos de dentro; el texto se queda igual. Un PDF que es casi todo texto apenas baja. La copia no lleva contraseña ni conserva como válida la firma digital.
- **PDF con contraseña:** se pueden abrir si sabes la contraseña. Al dividirlo en la web, el PDF nuevo conserva la misma; al unirlo con otros, el resultado no lleva contraseña.
- **GIF:** solo admite 256 colores y no guarda animaciones.
- **ICO:** sale cuadrado y de 256 píxeles como máximo.
- **HEIC y MOV:** las copias no guardan la fecha ni la ubicación. Los vídeos en H.265 se pasan a H.264 si tu navegador sabe leerlos; si no, se copian a MP4 tal cual y la página te avisa. El código de Python los convierte siempre.

## Privacidad

Tus imágenes y tus PDF nunca se envían a ningún servidor. La web de coolventor.pages.dev usa Cloudflare Web Analytics para contar visitas.

## Qué hay en este repositorio

| Archivo | Qué es |
|---|---|
| `index.html` | La web, con imágenes, PDF y código abierto |
| `pdf.html` | La misma web, abierta directamente en PDF |
| `apple.html` | La misma web, abierta directamente en Apple |
| `vendor/heic/` | [libheif](https://github.com/strukturag/libheif) 1.23.7, de [libheif-js](https://github.com/catdad-experiments/libheif-js), que lee las fotos HEIC (licencia LGPL 3.0) |
| `vendor/video/` | [Mediabunny](https://github.com/Vanilagy/mediabunny) 1.66.8, que convierte los vídeos (licencia MPL 2.0) |
| `vendor/pdfjs/` | [PDF.js](https://mozilla.github.io/pdf.js/) 6.5.438, de Mozilla, que lee los PDF (licencia Apache 2.0) |
| `comprimir.js` | Lo que comprime los PDF, explicado con comentarios |
| `vendor/pdflib/` | [pdf-lib](https://github.com/cantoo-scribe/pdf-lib), versión de Cantoo 2.11.1, que abre y guarda los PDF al comprimir (licencia MIT) |
| `conversor-imagenes.html` | La versión para usar sin internet |
| `conversor.py` | El conversor de imágenes en Python, explicado con comentarios |
| `conversor_pdf.py` | El conversor de PDF en Python, explicado con comentarios |
| `conversor_apple.py` | El conversor de fotos y vídeos de Apple en Python, explicado con comentarios |
| `LICENSE` | La licencia |

## Ayúdame a mejorarlo 🤝

Lo he hecho de código abierto porque me gustaría que la gente más experimentada me diese su opinión y, sobre todo, que lo mejorase, para poder seguir creciendo en comunidad y yo, por mi parte, seguir aprendiendo.

¿Tienes una idea o has encontrado un fallo? [Abre un Issue](https://github.com/AlvaroMartinezCarrasco2006/conversor-imagenes/issues). Todo comentario es bienvenido, también si estás empezando.

## Invítame a un café ☕

coolventor es gratis. Si te ha sido útil y quieres apoyarme, puedes hacerlo con una donación en **[Ko-fi](https://ko-fi.com/coolventor)**.

## Licencia

[MIT](LICENSE): puedes usarlo, cambiarlo y compartirlo, manteniendo el aviso de autor. PDF.js, pdf-lib, libheif y Mediabunny tienen sus propias licencias (Apache 2.0, MIT, LGPL 3.0 y MPL 2.0), guardadas en sus carpetas.

---

Hecho con cariño en España por Marto 🇪🇸
