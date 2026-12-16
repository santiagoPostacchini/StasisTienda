# Ficha de tienda editable — diseño

## Para qué
Mostrar en la facultad cómo se vería Stasis publicado en Steam (trailer, capturas, banners, descripción, reseñas,
requisitos) sin pagar Steam Direct. Link público en GitHub Pages que cualquiera abre; el dueño carga el contenido él mismo.

## Objetivos / no objetivos
- Sí: misma distribución, medidas y colores que una ficha de Steam actual (referencia: ficha de Hades, dic 2026).
- Sí: cada zona editable desde la página: textos con clic, imágenes/video con lápiz, listas con + / × / mover.
- No: compras, cuentas, login, carrito real. Los botones no hacen nada.
- Anti-objetivo: que se confunda con Steam de verdad. Sin logo ni nombre de Valve/Steam, pie "maqueta académica",
  `noindex`.

## Enfoques considerados
1. **El HTML es el dato (elegido).** `contenido.html` es la ficha; el modo edición la vuelve editable y la guarda en
   el navegador (IndexedDB); "Exportar" baja el `contenido.html` nuevo que se sube al repo. Mínimo código, todo editable
   igual.
2. Modelo JSON + plantillas JS. Más código y cada sección nueva exige tocar el render.
3. Botón "Publicar" que commitea con un token de GitHub desde la página. Más cómodo, pero token en el navegador y más
   código; se agrega si exportar/subir resulta pesado.

## Cómo
- Repo público `santiagoPostacchini/StasisTienda`, Pages desde `main` raíz → `santiagopostacchini.github.io/StasisTienda/`.
- `index.html` (encabezado de tienda + pie + barra de edición), `estilo.css`, `app.js`, `contenido.html`, `media/`.
- Sin frameworks ni build. CSS propio con valores medidos de Steam (no se copian sus hojas ni imágenes).
- Edición con `?editar`: textos `contenteditable` (pegado como texto plano), imágenes por archivo (comprimidas a WebP,
  máx. 1920 px; GIF tal cual) o link, video por link (YouTube o `media/x.mp4`), listas con `<template>`, secciones
  opcionales con ojo (mostrar/ocultar). Borrador en IndexedDB; Exportar / Importar / Restablecer.
- Contenido inicial: plantilla genérica con placeholders que indican el tamaño de cada imagen.
