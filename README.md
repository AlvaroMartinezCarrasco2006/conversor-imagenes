# 🌙 coolventor

**Convierte tus imágenes gratis, rápido y sin subirlas a ningún sitio.**

👉 **[Úsalo aquí: coolventor.pages.dev](https://coolventor.pages.dev)**

![coolventor en modo noche](captura.png)

## Hola 👋

Buenas, soy Marto (Álvaro). Soy un joven estudiante de España apasionado por el código y por ayudar a los demás.

Hay muchísimas páginas para convertir archivos, pero casi siempre son o muy lentas, o muy malas, o directamente de pago, y no estoy de acuerdo con eso. Así que he creado este proyecto yo solo, junto a Claude, la inteligencia artificial, para ofrecer a la gente una página de conversión buena, fácil de usar y libre para todo el mundo.

## Qué puede hacer

- Convierte a **JPG, PNG, WebP, PDF, GIF, ICO, BMP y TIFF**.
- Varias imágenes a la vez: arrástralas, elígelas o pégalas con Ctrl+V.
- Tus fotos **no salen de tu ordenador**: todo se hace en tu navegador.
- Modo noche y modo día.
- Funciona también sin internet.

## Cómo usarlo

### En la web
1. Entra en [coolventor.pages.dev](https://coolventor.pages.dev).
2. Elige el formato.
3. Suelta tus fotos y pulsa **Descargar**.

### Sin internet, con la página
Descarga [`conversor-imagenes.html`](conversor-imagenes.html) (botón de descarga de GitHub) y ábrelo con doble clic. No hay que instalar nada.

### Sin internet, con Python
No hace falta saber programar ni cambiar nada del código.

1. Instala Python desde [python.org/downloads](https://www.python.org/downloads/).
2. Crea una carpeta y guarda dentro [`conversor.py`](conversor.py).
3. Mete tus fotos en esa misma carpeta.
4. Haz doble clic en `conversor.py`, escribe el número del formato y pulsa Intro.

Las copias salen en la carpeta `convertidas`; tus originales no se tocan. La primera vez necesita internet porque instala solo lo que le falta (Pillow). En Mac o Linux: `python3 conversor.py`.

## Cosas que conviene saber

- **PDF:** sale un archivo por cada imagen.
- **GIF:** solo admite 256 colores y no guarda animaciones.
- **ICO:** sale cuadrado y de 256 píxeles como máximo.
- **HEIC** (las fotos del iPhone) todavía no está incluido.

## Privacidad

Las imágenes nunca se envían a ningún servidor. La web de coolventor.pages.dev usa Cloudflare Web Analytics para contar visitas.

## Qué hay en este repositorio

| Archivo | Qué es |
|---|---|
| `index.html` | La página web |
| `conversor-imagenes.html` | La versión para usar sin internet |
| `conversor.py` | El conversor en Python, explicado con comentarios |
| `LICENSE` | La licencia |

## Ayúdame a mejorarlo 🤝

Lo he hecho de código abierto porque me gustaría que la gente más experimentada me diese su opinión y, sobre todo, que lo mejorase, para poder seguir creciendo en comunidad y yo, por mi parte, seguir aprendiendo.

¿Tienes una idea o has encontrado un fallo? [Abre un Issue](https://github.com/AlvaroMartinezCarrasco2006/conversor-imagenes/issues). Todo comentario es bienvenido, también si estás empezando.

## Invítame a un café ☕

coolventor es gratis. Si te ha sido útil y quieres apoyarme, puedes hacerlo con una donación en **[Ko-fi](https://ko-fi.com/coolventor)**.

## Licencia

[MIT](LICENSE): puedes usarlo, cambiarlo y compartirlo, manteniendo el aviso de autor.

---

Hecho con cariño en España por Marto 🇪🇸
