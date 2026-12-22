// Ficha de tienda editable. Vista: visor de medios, tira de miniaturas, lightbox.
// Edición (?editar): contrato de atributos en docs/2026-12-16-ficha-tienda-plan.md.
import { $, $$, idYoutube, esVideo, limpiar as limpiarDe, sanear } from './util.js';

const ficha = document.getElementById('ficha');
const editando = new URLSearchParams(location.search).has('editar');
const limpiar = () => limpiarDe(ficha);

// ---------- Borrador local (IndexedDB: aguanta imágenes que no entran en localStorage) ----------
const base = new Promise((ok, mal) => {
  const r = indexedDB.open('ficha-tienda', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => mal(r.error);
});
async function kv(modo, op, ...args) {
  const db = await base;
  return new Promise((ok, mal) => {
    const r = db.transaction('kv', modo).objectStore('kv')[op](...args);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => mal(r.error);
  });
}
// El borrador recuerda sobre qué versión publicada se hizo, para avisar si después se publicó otra.
let publicado = '';
const leerBorrador = () => kv('readonly', 'get', 'borrador');
const guardarBorrador = html => kv('readwrite', 'put', { html, base: publicado }, 'borrador');
const borrarBorrador = () => kv('readwrite', 'delete', 'borrador');

// ---------- Carga ----------
async function cargar() {
  try {
    const r = await fetch('contenido.html', { cache: 'no-cache' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    publicado = await r.text();
  } catch (e) {
    console.error('No se pudo cargar contenido.html', e);
    ficha.innerHTML = '<div class="error-carga">No se pudo cargar <b>contenido.html</b>. Abrí la página desde GitHub Pages o desde un servidor local (no con doble clic).</div>';
    return;
  }
  let borrador = null;
  try {
    borrador = await leerBorrador();
    if (borrador?.html === publicado) { await borrarBorrador(); borrador = null; } // ya está subido
  } catch (e) {
    console.error('No se pudo leer el borrador local', e);
    if (editando) avisar('⚠ Este navegador no deja guardar borradores: exportá antes de cerrar.');
  }
  ficha.replaceChildren(sanear(borrador?.html ?? publicado));
  const viejo = borrador && borrador.base !== publicado;
  if (viejo) {
    const txt = 'Tu borrador de este navegador es de antes de la última versión publicada (¿la subiste desde otra compu?). «Restablecer» muestra lo publicado.';
    if (editando) avisar(`⚠ ${txt}`);
    else $('#aviso').firstChild.textContent = `${txt} `;
  }
  if (borrador && !editando) $('#aviso').hidden = false;
  preparar();
}

function preparar() {
  $$('.mini', ficha).forEach(m => m.replaceChildren(elementoMedio(m.dataset.tipo, m.dataset.src, false)));
  espejarNombre();
  $$('.tono', ficha).forEach(tono);
  const primera = $('.mini', ficha);
  if (primera) mostrar(primera);
  ajustarEtiquetas();
  actualizarMango();
  if (editando) activarEdicion();
  else colapsar();
}

function espejarNombre() {
  const nombre = $('#nombre', ficha)?.textContent.trim() || 'Juego';
  $$('[data-nombre]', ficha).forEach(e => { e.textContent = nombre; });
  document.title = `${nombre} — ficha de tienda (maqueta)`;
}

// El color de "Muy positivas" / "Variadas" / "Negativas" sale del texto.
function tono(e) {
  const t = e.textContent.toLowerCase();
  e.classList.toggle('neg', t.includes('negativ'));
  e.classList.toggle('mix', /variad|mixt|mixed/.test(t));
}

// Etiquetas: como en la tienda, sólo las que entran en una línea, seguidas del "+".
function ajustarEtiquetas() {
  const tags = $$('[data-lista="etiquetas"] > .tag', ficha), mas = $('.tag.mas', ficha);
  tags.forEach(t => t.classList.remove('fuera'));
  if (editando || !mas || !tags.length) return;
  for (let i = tags.length - 1; i > 0 && mas.offsetTop > tags[0].offsetTop; i--) tags[i].classList.add('fuera');
}

// "Leer más" en la descripción larga (se espera a las imágenes para medir bien).
async function colapsar() {
  for (const c of $$('.colapsable', ficha)) {
    await Promise.allSettled($$('img', c).map(i => i.decode()));
    if (c.scrollHeight <= 900 || c.nextElementSibling?.classList.contains('leer-mas')) continue;
    c.classList.add('cerrado');
    const b = document.createElement('div');
    b.className = 'leer-mas';
    b.textContent = 'LEER MÁS';
    c.after(b);
  }
}

// ---------- Visor de medios ----------
function elementoMedio(tipo, src, grande) {
  const yt = idYoutube(src);
  if (tipo === 'video' && !src) {
    if (!grande) return Object.assign(document.createElement('img'), { src: 'media/marcador-captura.svg', alt: '' });
    const d = document.createElement('div');
    d.className = 'visor-vacio';
    d.textContent = editando ? 'Trailer: hacé clic en su miniatura y pegá un link de YouTube o la ruta de un .mp4 (ej: media/trailer.mp4).' : 'Trailer';
    return d;
  }
  if (tipo === 'video' && yt && grande) {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&mute=1&rel=0`;
    f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    return f;
  }
  if (tipo === 'video' && !yt) {
    const v = document.createElement('video');
    v.muted = true;
    v.playsInline = true;
    if (grande) Object.assign(v, { src, controls: true, autoplay: true });
    else Object.assign(v, { src: `${src}#t=1`, preload: 'metadata' });
    return v;
  }
  return Object.assign(document.createElement('img'), { src: yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : src, alt: '' });
}

function mostrar(mini) {
  $$('.mini.sel', ficha).forEach(m => m.classList.remove('sel'));
  mini.classList.add('sel');
  $('.visor', ficha)?.replaceChildren(elementoMedio(mini.dataset.tipo, mini.dataset.src, true));
}

function actualizarMango() {
  const tira = $('.tira', ficha), mango = $('.mango', ficha);
  if (!tira || !mango) return;
  const total = tira.scrollWidth || 1;
  mango.style.width = `${Math.min(100, (tira.clientWidth / total) * 100)}%`;
  mango.style.left = `${(tira.scrollLeft / total) * 100}%`;
}
document.addEventListener('scroll', e => { if (e.target.classList?.contains('tira')) actualizarMango(); }, true);
addEventListener('resize', () => { actualizarMango(); ajustarEtiquetas(); });

// Arrastrar el mango de la barra.
document.addEventListener('pointerdown', e => {
  const mango = e.target.closest('#ficha .mango');
  if (!mango) return;
  const tira = $('.tira', ficha), x0 = e.clientX, s0 = tira.scrollLeft;
  const escala = tira.scrollWidth / mango.parentElement.clientWidth;
  tira.style.scrollBehavior = 'auto';
  const mover = ev => { tira.scrollLeft = s0 + (ev.clientX - x0) * escala; };
  const soltar = () => { removeEventListener('pointermove', mover); tira.style.scrollBehavior = ''; };
  addEventListener('pointermove', mover);
  addEventListener('pointerup', soltar, { once: true });
  e.preventDefault();
});

// ---------- Lightbox ----------
const caja = $('#caja');
function abrirCaja(paso = 0) {
  const imgs = $$('.mini[data-tipo="img"]', ficha);
  if (!imgs.length) return;
  const i = (imgs.indexOf($('.mini.sel', ficha)) + paso + imgs.length) % imgs.length;
  mostrar(imgs[i]);
  $('img', caja).src = imgs[i].dataset.src;
  if (!caja.open) caja.showModal();
}
caja.addEventListener('click', e => {
  if (e.target === caja) return caja.close();
  const f = e.target.closest('.caja-flecha');
  if (f) abrirCaja(f.classList.contains('der') ? 1 : -1);
});
caja.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') abrirCaja(1);
  if (e.key === 'ArrowLeft') abrirCaja(-1);
});

// ---------- Clics de la vista ----------
document.addEventListener('click', e => {
  if (!e.target.closest('#ficha')) return;
  if (editando && clicEdicion(e)) return;
  const t = e.target;
  const mini = t.closest('.mini');
  if (mini) return mostrar(mini);
  if (t.closest('.visor > img')) return abrirCaja();
  const flecha = t.closest('.flecha');
  if (flecha) {
    const tira = $('.tira', ficha);
    return tira.scrollBy({ left: (flecha.classList.contains('der') ? 1 : -1) * tira.clientWidth * 0.75 });
  }
  const pista = t.closest('.pista');
  if (pista && !t.closest('.mango')) {
    const tira = $('.tira', ficha), r = pista.getBoundingClientRect();
    return tira.scrollTo({ left: ((e.clientX - r.left) / r.width) * tira.scrollWidth - tira.clientWidth / 2 });
  }
  const leer = t.closest('.leer-mas');
  if (leer) { leer.previousElementSibling.classList.remove('cerrado'); leer.remove(); }
});

// ---------- Modo edición ----------
let soportaPlano = true;
function activarEdicion() {
  document.body.classList.add('editando');
  $('#editor').hidden = false;
  $$('[data-e]', ficha).forEach(e => {
    if (soportaPlano) {
      try { e.contentEditable = 'plaintext-only'; return; } catch { soportaPlano = false; }
    }
    e.contentEditable = 'true';
  });
  $$('[data-rico]', ficha).forEach(e => { e.contentEditable = 'true'; });
  const m = location.hostname.match(/^([\w-]+)\.github\.io$/);
  const repo = location.pathname.split('/')[1];
  if (m && repo) Object.assign($('#ed-subir'), { href: `https://github.com/${m[1]}/${repo}/upload/main`, hidden: false });
}

function clicEdicion(e) {
  const t = e.target;
  const img = t.closest('img[data-img]');
  if (img) { abrirMedio({ img }); return true; }
  const mini = t.closest('.mini');
  if (mini) { mostrar(mini); abrirMedio({ mini }); return true; }
  const chk = t.closest('[data-chk]');
  if (chk) { chk.textContent = chk.textContent ? '' : '✔'; guardarPronto(); return true; }
  const pulgar = t.closest('[data-voto] .pulgar');
  if (pulgar) {
    const voto = pulgar.closest('[data-voto]');
    const neg = voto.classList.toggle('negativo');
    const txt = $('.res-voto-txt', voto);
    if (txt) txt.textContent = neg ? 'No recomendado' : 'Recomendado';
    guardarPronto();
    return true;
  }
  return false;
}

ficha.addEventListener('input', e => {
  if (!editando) return;
  if (e.target.id === 'nombre') espejarNombre();
  if (e.target.classList?.contains('tono')) tono(e.target);
  guardarPronto();
});
ficha.addEventListener('paste', e => {
  if (!editando) return;
  e.preventDefault();
  let txt = e.clipboardData.getData('text/plain');
  const campo = e.target.closest?.('[data-e]');
  if (campo && campo.dataset.e !== 'lineas') txt = txt.replace(/\s*\n\s*/g, ' ');
  document.execCommand('insertText', false, txt);
});
ficha.addEventListener('keydown', e => {
  const campo = e.target.closest?.('[data-e]');
  if (editando && e.key === 'Enter' && campo && campo.dataset.e !== 'lineas') { e.preventDefault(); campo.blur(); }
});

// Barrita flotante sobre el ítem de lista / sección opcional que está bajo el mouse.
const herr = $('#herr');
let item = null, opcional = null;
ficha.addEventListener('mouseover', e => {
  if (!editando) return;
  const i = e.target.closest('[data-lista] > *'), o = e.target.closest('[data-opcional]');
  if (!i && !o) return;
  item = i; opcional = o;
  ubicarHerr();
});
function ubicarHerr() {
  const blanco = item ?? opcional;
  if (!blanco?.isConnected) { herr.hidden = true; return; }
  for (const b of $$('[data-acc]', herr)) b.hidden = b.dataset.acc === 'ojo' ? !opcional : !item;
  if (item) {
    $('[data-acc="antes"]', herr).disabled = !item.previousElementSibling;
    $('[data-acc="despues"]', herr).disabled = !item.nextElementSibling;
    $('[data-acc="quitar"]', herr).disabled = item.parentElement.children.length < 2;
  }
  if (opcional) $('[data-acc="ojo"]', herr).textContent = `${opcional.classList.contains('oculto') ? 'Mostrar' : 'Ocultar'} ${opcional.dataset.opcional}`;
  herr.hidden = false;
  const r = blanco.getBoundingClientRect();
  herr.style.top = `${r.top + scrollY - herr.offsetHeight}px`;
  herr.style.left = `${Math.max(0, r.right + scrollX - herr.offsetWidth)}px`;
}
herr.addEventListener('click', e => {
  const acc = e.target.closest('button')?.dataset.acc;
  if (acc === 'antes') item.previousElementSibling?.before(item);
  if (acc === 'despues') item.nextElementSibling?.after(item);
  if (acc === 'duplicar') {
    const copia = item.cloneNode(true);
    copia.classList.remove('sel');
    item.after(copia);
  }
  if (acc === 'quitar' && item.parentElement.children.length > 1) {
    const eraSel = item.classList.contains('sel');
    item.remove();
    item = null;
    if (eraSel && $('.mini', ficha)) mostrar($('.mini', ficha));
  }
  if (acc === 'ojo') opcional.classList.toggle('oculto');
  if (!acc) return;
  ajustarEtiquetas();
  actualizarMango();
  ubicarHerr();
  guardarPronto();
});

// Diálogo para cambiar imágenes, medios del visor y el fondo.
const dlg = $('#dlg');
let destino = null;
function abrirMedio(d) {
  destino = d;
  const actual = d.img?.getAttribute('src') ?? d.mini?.dataset.src ?? d.fondo?.style.backgroundImage.slice(5, -2) ?? '';
  const campo = $('#dlg-url');
  campo.value = actual.startsWith('data:') ? '' : actual;
  campo.placeholder = actual.startsWith('data:') ? 'Ahora: imagen subida desde la compu (vacío = no cambiar)' : 'https://… o media/archivo.jpg';
  $('#dlg-tit').textContent = d.mini ? 'Trailer o captura' : d.fondo ? 'Fondo de la página' : 'Cambiar imagen';
  $('#dlg-tam').textContent = `Tamaño sugerido: ${d.img?.dataset.tam ?? (d.mini ? '1920 × 1080 (16:9)' : d.fondo ? '1438 × 810, oscuro hacia abajo' : 'hasta 600 px de ancho')}`;
  $('#dlg-ayuda').textContent = d.mini
    ? 'Para un video pegá un link de YouTube o la ruta de un .mp4 subido al repo (ej: media/trailer.mp4). Para una captura, elegí el archivo.'
    : 'Las fotos se achican a 1920 px y se guardan dentro de la ficha. Los GIF se guardan tal cual.';
  $('#dlg-quitar').hidden = !d.fondo;
  dlg.showModal();
}
// Aplicar es el único botón de envío: Enter en el campo también aplica.
$('form', dlg).addEventListener('submit', () => aplicar($('#dlg-url').value.trim()));
$('#dlg-cancelar').addEventListener('click', () => dlg.close());
$('#dlg-quitar').addEventListener('click', () => {
  destino.fondo.style.backgroundImage = '';
  guardarPronto();
  dlg.close();
});
$('#dlg-elegir').addEventListener('click', () => $('#dlg-archivo').click());
$('#dlg-archivo').addEventListener('change', async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  if (f.type.startsWith('video/')) {
    // Un video no entra en la ficha guardada: tiene que estar subido al repo (o en YouTube).
    return alert('Los videos no se guardan dentro de la ficha. Escribí en el campo la ruta del video subido al repo, por ejemplo: media/trailer.mp4 (o pegá un link de YouTube).');
  }
  try {
    aplicar(await comprimir(f));
    dlg.close();
  } catch (err) {
    console.error('No se pudo leer la imagen', err);
    alert(`No se pudo leer la imagen: ${err.message}`);
  }
});

function aplicar(url) {
  const d = destino;
  if (!d || !url) return; // vacío = no cambiar (el fondo se quita con su botón)
  if (d.img) d.img.src = url;
  if (d.mini) {
    d.mini.dataset.src = url;
    d.mini.dataset.tipo = esVideo(url) ? 'video' : 'img';
    d.mini.replaceChildren(elementoMedio(d.mini.dataset.tipo, url, false));
    mostrar(d.mini);
  }
  if (d.fondo) d.fondo.style.backgroundImage = `url(${JSON.stringify(url)})`;
  if (d.rango) {
    const img = Object.assign(document.createElement('img'), { src: url, alt: '' });
    img.dataset.img = '';
    d.rango.insertNode(img);
  }
  guardarPronto();
}

const leerDataURL = f => new Promise((ok, mal) => {
  const r = new FileReader();
  r.onload = () => ok(r.result);
  r.onerror = () => mal(r.error);
  r.readAsDataURL(f);
});
async function comprimir(f) {
  if (/image\/(gif|svg)/.test(f.type)) return leerDataURL(f);
  const bmp = await createImageBitmap(f);
  const k = Math.min(1, 1920 / bmp.width);
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/webp', 0.85);
}

// Botones de formato (no roban el foco para no perder la selección).
const enRico = () => {
  const n = getSelection().anchorNode;
  return (n?.nodeType === Node.ELEMENT_NODE ? n : n?.parentElement)?.closest('[data-rico]');
};
$('.ed-grupo').addEventListener('mousedown', e => e.preventDefault());
$('.ed-grupo').addEventListener('click', e => {
  const cmd = e.target.closest('button')?.dataset.cmd;
  if (!cmd) return;
  if (!enRico()) return avisar('Poné el cursor dentro de «Acerca de este juego» o «Reseñas».');
  if (cmd === 'h2' || cmd === 'p') document.execCommand('formatBlock', false, cmd);
  if (cmd === 'bold') document.execCommand('bold');
  if (cmd === 'lista') document.execCommand('insertUnorderedList');
  if (cmd === 'imagen') abrirMedio({ rango: getSelection().getRangeAt(0).cloneRange() });
  guardarPronto();
});

$('#ed-fondo').addEventListener('click', () => abrirMedio({ fondo: $('.fondo', ficha) }));
$('#ed-exportar').addEventListener('click', () => {
  const a = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(new Blob([limpiar()], { type: 'text/html' })),
    download: 'contenido.html',
  });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  avisar($('#ed-subir').hidden ? 'Exportado: subí contenido.html al repo reemplazando el anterior.' : 'Exportado: tocá «Subir a GitHub» y arrastrá contenido.html.');
});
$('#ed-importar').addEventListener('click', () => $('#ed-archivo').click());
$('#ed-archivo').addEventListener('change', async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const nueva = sanear(await f.text());
    if (!$('.pagina', nueva)) throw new Error('no parece un contenido.html exportado desde esta página');
    if (!confirm('¿Reemplazar la ficha por la del archivo? Lo que no exportaste se pierde.')) return;
    ficha.replaceChildren(nueva);
    preparar();
    guardarPronto();
  } catch (err) {
    console.error('No se pudo importar', err);
    alert(`No se pudo importar: ${err.message}`);
  }
});
$('#ed-restablecer').addEventListener('click', async () => {
  clearTimeout(temporizador); // que un guardado pendiente no reviva el borrador
  pendiente = false;
  if (!confirm('¿Descartar todos tus cambios no publicados y volver a lo que está en el repo?')) return;
  try { await borrarBorrador(); } catch (e) { console.error('No se pudo borrar el borrador', e); }
  location.reload();
});
$('#ed-ver').addEventListener('click', async e => {
  e.preventDefault();
  await guardarYa();
  location.href = e.currentTarget.href;
});
// Arrastrar y soltar metería HTML con formato en los textos: sólo se pega.
ficha.addEventListener('drop', e => { if (editando) e.preventDefault(); });

const avisar = txt => { $('#estado').textContent = txt; };
let temporizador, pendiente = false;
function guardarPronto() {
  pendiente = true;
  clearTimeout(temporizador);
  avisar('Guardando…');
  temporizador = setTimeout(guardarYa, 400);
}
async function guardarYa() {
  clearTimeout(temporizador);
  if (!pendiente) return;
  pendiente = false;
  try {
    await guardarBorrador(limpiar());
    avisar('Guardado en este navegador. Para publicarlo: Exportar y subir.');
  } catch (e) {
    console.error('No se pudo guardar el borrador', e);
    avisar(`⚠ No se pudo guardar: ${e.message}. Exportá para no perder los cambios.`);
  }
}
addEventListener('pagehide', guardarYa);

// Pantallas más angostas que la ficha: se ve entera, achicada (no en edición: desacomoda la barrita).
function encajar() { document.body.style.zoom = !editando && innerWidth < 1240 ? innerWidth / 1240 : ''; }
addEventListener('resize', encajar);

if (ficha) { encajar(); cargar(); }
