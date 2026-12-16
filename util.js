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
    for (const a of [...e.attributes]) if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) e.removeAttribute(a.name);
  }
  return t.content;
}
