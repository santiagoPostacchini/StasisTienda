# Ficha de tienda (maqueta)

Maqueta de una ficha de tienda de videojuegos, con la misma distribución que una ficha de Steam, para mostrar cómo se
vería un juego publicado. No vende nada ni está afiliada a ninguna plataforma.

- Ver: https://santiagopostacchini.github.io/StasisTienda/
- Editar: https://santiagopostacchini.github.io/StasisTienda/?editar

## Editar

Con `?editar` aparece una barra abajo y todo lo punteado se puede tocar:

- **Textos:** clic y escribir. El nombre del juego (el título grande) se copia solo a los otros lugares donde aparece.
- **Imágenes:** clic en la imagen → elegir un archivo de la compu o pegar un link. Las fotos se achican a 1920 px.
- **Trailer y capturas:** clic en una miniatura de la tira. Para video, link de YouTube o la ruta de un `.mp4` subido
  a la carpeta `media/` (ej: `media/trailer.mp4`).
- **Listas** (capturas, etiquetas, características, requisitos, reseñas…): al pasar el mouse aparece una barrita para
  mover, duplicar o quitar.
- **Secciones opcionales** (descuento, premios, logros, clasificación…): la misma barrita tiene «Mostrar / Ocultar».
- **Acerca de / Reseñas:** botones Título, Párrafo, N, Lista e Imagen de la barra de abajo.
- **✔ de idiomas** y **pulgar de las reseñas:** clic para alternar.

Los cambios se guardan solos en ese navegador. Para que los vea todo el mundo:

1. **Exportar contenido.html**.
2. **Subir a GitHub** (abre la página de subida del repo) → arrastrar el `contenido.html` descargado → *Commit changes*.
3. En un minuto el link público muestra lo mismo.

**Restablecer** descarta lo que no subiste. **Importar** carga un `contenido.html` (por ejemplo, para seguir en otra compu).

## Tamaños sugeridos

| Zona | Tamaño |
|---|---|
| Cápsula principal | 460 × 215 |
| Capturas | 1920 × 1080 (16:9) |
| Fondo de página | 1438 × 810, que se oscurezca hacia abajo |
| Imágenes de «Acerca de» | hasta 600 px de ancho (también GIF) |

La subida desde la web de GitHub acepta archivos de hasta 25 MB; un trailer más pesado conviene subirlo a YouTube o
con `git push`.

## Archivos

`index.html` (encabezado, pie y editor) · `contenido.html` (la ficha) · `estilo.css` · `app.js` · `util.js` ·
`prueba.html` (pruebas: abrirla en el navegador tiene que decir OK) · `media/` · `docs/` (diseño y plan).
