# Ficha de tienda editable — plan

> Ejecución nativa (en esta sesión). Diseño: `docs/2026-12-16-ficha-tienda-design.md`.

**Objetivo:** ficha estilo tienda de Steam, editable por zonas, publicada en GitHub Pages.
**Arquitectura:** `contenido.html` (la ficha) se inyecta en `#ficha` de `index.html`; `app.js` hace visor de medios y
modo edición; borrador en IndexedDB; exportar baja el `contenido.html` limpio.
**Stack:** HTML + CSS + JS (módulo ES) sin dependencias.

## Restricciones globales
- Medidas de referencia (Steam, dic 2026): contenido 1200 px; visor 808×455; columna derecha 375; cápsula 375×175;
  miniaturas 116×65; columna de descripción 780; bloques derechos 396 (16 px de padding).
- Colores: fondo `#1b2838`, encabezado `#171d25`, texto `#c6d4df`, enlaces `#67c1f5`, subtítulos `#798a95`,
  reseña positiva `#66c0f4`, botón verde `linear-gradient(to right,#75b022 5%,#588a1b 95%)` texto `#d2efa9`.
- Sin logo ni nombre de Valve/Steam; pie "maqueta académica"; `<meta name="robots" content="noindex">`.

## Atributos de edición (contrato entre `contenido.html` y `app.js`)
- `data-e` texto de una línea (Enter = salir); `data-e="lineas"` permite saltos.
- `data-rico` texto con formato (Título / Párrafo / Negrita / Lista / Imagen).
- `img[data-img]` imagen reemplazable; `data-tam="W×H"` tamaño sugerido.
- `[data-lista] > *` ítems: mover antes / duplicar / quitar (nunca el último).
- `[data-opcional="nombre"]` sección que se muestra u oculta (`.oculto`).
- `.mini[data-tipo][data-src]` medio del visor (img | video: YouTube o mp4).
- `[data-chk]` casilla ✔ que alterna; `[data-voto]` reseña recomendada / no recomendada.
- `[data-nombre]` espejo del título `#nombre`.
- `.fondo[data-bg]` fondo de la página.

## Review focus
1. Exportar → subir → recargar: el `contenido.html` exportado no lleva restos del editor (contenteditable, `.activa`,
   visor lleno). Prueba: `prueba.html` (limpiar() sobre una ficha editada).
2. Imagen grande (foto 4000 px) → se comprime a ≤1920 px WebP; GIF no se toca.
3. Link de YouTube (watch?v=, youtu.be/, shorts/) → iframe embed; `media/x.mp4` → `<video>`.
4. Borrador igual a lo publicado → se borra solo (no queda el aviso de "borrador sin publicar").
5. Pegar desde Word/web → entra como texto plano.

## Tareas
1. `index.html` + `estilo.css` + `contenido.html` + `media/*.svg`: maqueta estática completa (encabezado, barra de
   tienda, migas, título, visor+tira, columna derecha, cola, compra, reseñas de prensa, acerca de, requisitos, bloques
   derechos, reseñas de usuarios, pie). Verificar con captura lado a lado contra la ficha real.
2. `app.js` modo vista: cargar contenido (borrador o publicado), visor, tira con barra y flechas, lightbox, espejo del
   nombre. Verificar en navegador.
3. `app.js` modo edición + `prueba.html`: todo el contrato de atributos, diálogo de medios, barra de edición,
   exportar/importar/restablecer. Verificar con Playwright y `prueba.html`.
4. Repo público + Pages + README corto de uso. Verificar el link publicado.
