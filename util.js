// Funciones puras de la ficha (probadas en prueba.html).
export const $ = (sel, raiz = document) => raiz.querySelector(sel);
export const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

export function idYoutube(url = '') {
  return url.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/)?.[1] ?? null;
}
export const esVideo = url => !!idYoutube(url) || /\.(mp4|webm|mov)([?#]|$)/i.test(url);

// Copia de la ficha sin nada de lo que agrega la página al mostrarse o editarse.
export function limpiar(raiz) {
  const c = raiz.cloneNode(true);
  $$('[contenteditable]', c).forEach(e => e.removeAttribute('contenteditable'));
  $$('.sel, .cerrado, .fuera', c).forEach(e => e.classList.remove('sel', 'cerrado', 'fuera'));
  $$('.leer-mas', c).forEach(e => e.remove());
  $('.visor', c)?.replaceChildren();
  $$('.mini', c).forEach(m => m.replaceChildren()); // la miniatura se rehace desde data-src al cargar
  $('.mango', c)?.removeAttribute('style');
  return c.innerHTML;
}

// La ficha llega de un archivo (repo, borrador o importado): se inserta sin nada ejecutable.
// El dominio usuario.github.io lo comparten todas las Pages de la cuenta.
export function sanear(html) {
  const t = document.createElement('template');
  t.innerHTML = html; // contenido inerte: no corre scripts ni carga nada
  $$('script, iframe, object, embed, link, meta, style, base, form, svg, math', t.content).forEach(e => e.remove());
  for (const e of $$('*', t.content)) {
    for (const a of [...e.attributes]) {
      const n = a.name.toLowerCase();
      const fuera = n.startsWith('on')
        || (n === 'id' && a.value !== 'nombre') // los ids del editor no se pueden pisar
        || (n === 'style' && !e.classList.contains('fondo'))
        || (/^(href|src|data-src|poster|action|formaction|xlink:href)$/.test(n) && !urlSegura(a.value, n.endsWith('src')));
      if (fuera) e.removeAttribute(a.name);
    }
  }
  return t.content;
}

// Lista blanca de esquemas, resuelta como lo hace el navegador (ignora tabs, saltos y controles del esquema).
function urlSegura(valor, esFuente) {
  try {
    const { protocol } = new URL(valor, location.href);
    return ['http:', 'https:', 'mailto:'].includes(protocol) || (esFuente && ['data:', 'blob:'].includes(protocol));
  } catch {
    return false;
  }
}
