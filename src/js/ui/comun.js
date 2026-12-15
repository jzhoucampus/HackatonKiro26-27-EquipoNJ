/*
 * Elementos comunes de la interfaz: cabecera, navegación, pie legal, avisos y errores de formulario.
 * Los datos del usuario se insertan siempre con textContent.
 */
(function (raiz) {
  'use strict';
  var ONG = raiz.ONG = raiz.ONG || {};
  var doc = raiz.document;

  var ENLACES = [
    { href: 'index.html', texto: 'Inicio' },
    { href: 'nosotros.html', texto: 'La ONG' },
    { href: 'entidad.html', texto: 'Entidad' },
    { href: 'donantes.html', texto: 'Donantes' },
    { href: 'donaciones.html', texto: 'Donaciones' },
    { href: 'fiscalidad.html', texto: 'Fiscalidad' }
  ];

  function el(nombre, atributos, texto) {
    var e = doc.createElement(nombre);
    if (atributos) {
      Object.keys(atributos).forEach(function (k) { e.setAttribute(k, atributos[k]); });
    }
    if (texto !== undefined) { e.textContent = texto; }
    return e;
  }

  function paginaActual() {
    var partes = raiz.location.pathname.split('/');
    var nombre = partes[partes.length - 1] || 'index.html';
    return nombre;
  }

  // Logotipo de respaldo (SVG) por si falta img/logo-ong.svg. Sustituya ese archivo por el logotipo oficial.
  var LOGO_RESPALDO = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
    '<rect width="64" height="64" rx="14" fill="#0B3954"/>' +
    '<circle cx="46" cy="18" r="6" fill="#B45309"/>' +
    '<path d="M6 40 Q32 8 58 40 M6 40 H58" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M6 50 Q14 44 22 50 T38 50 T54 50" fill="none" stroke="#2DBE96" stroke-width="3.5" stroke-linecap="round"/>' +
    '</svg>');

  function crearMarca() {
    var enlace = el('a', { 'class': 'marca', href: 'index.html' });
    var logo = el('img', {
      id: 'logo-ong',
      src: 'img/logo-ong.jpeg',
      alt: 'Logotipo de Puente Solidario Aragón',
      width: '48',
      height: '48'
    });
    logo.addEventListener('error', function alFallar() {
      logo.removeEventListener('error', alFallar);
      logo.setAttribute('src', LOGO_RESPALDO);
    });
    enlace.appendChild(logo);
    var texto = el('span', { 'class': 'marca-texto' });
    texto.appendChild(el('span', { 'class': 'marca-nombre' }, 'Puente Solidario Aragón'));
    texto.appendChild(el('span', { 'class': 'marca-lema' }, 'Gestión de donaciones'));
    enlace.appendChild(texto);
    return enlace;
  }

  function pintarCabecera() {
    var header = doc.querySelector('header');
    if (!header) { return; }
    header.textContent = '';
    header.appendChild(crearMarca());
    var nav = el('nav', { 'aria-label': 'Navegación principal' });
    var ul = el('ul');
    var actual = paginaActual();
    ENLACES.forEach(function (enlace) {
      var li = el('li');
      var a = el('a', { href: enlace.href }, enlace.texto);
      var esActual = actual === enlace.href ||
        (enlace.href === 'donaciones.html' && actual === 'certificado.html');
      if (esActual) { a.setAttribute('aria-current', 'page'); }
      li.appendChild(a);
      ul.appendChild(li);
    });
    nav.appendChild(ul);
    header.appendChild(nav);

    var salto = el('a', { 'class': 'saltar', href: '#contenido' }, 'Saltar al contenido');
    doc.body.insertBefore(salto, doc.body.firstChild);
  }

  function pintarPie() {
    var footer = doc.querySelector('footer');
    if (!footer) { return; }
    footer.textContent = '';
    footer.appendChild(el('p', null, 'Aplicación de demostración con datos ficticios. Los textos legales son orientativos.'));
    var ul = el('ul');
    [['aviso-legal.html', 'Aviso Legal'], ['privacidad.html', 'Política de Privacidad']].forEach(function (par) {
      var li = el('li');
      li.appendChild(el('a', { href: par[0] }, par[1]));
      ul.appendChild(li);
    });
    footer.appendChild(ul);
  }

  function regionAvisos() {
    var r = doc.getElementById('avisos');
    if (!r) {
      r = el('div', { id: 'avisos', 'aria-live': 'polite' });
      var main = doc.querySelector('main');
      doc.body.insertBefore(r, main);
    }
    return r;
  }

  /** tipo: 'exito' | 'error' | 'info' */
  function mostrarAviso(texto, tipo) {
    var region = regionAvisos();
    region.textContent = '';
    var p = el('p', { 'class': 'aviso aviso-' + (tipo || 'info') }, texto);
    if (tipo === 'error') { p.setAttribute('role', 'alert'); }
    region.appendChild(p);
  }

  function limpiarErrores(formulario) {
    Array.prototype.forEach.call(formulario.querySelectorAll('.error'), function (e) { e.remove(); });
    Array.prototype.forEach.call(formulario.querySelectorAll('[aria-invalid]'), function (c) {
      c.removeAttribute('aria-invalid');
      c.removeAttribute('aria-describedby');
    });
  }

  /** Muestra cada error junto a su campo y mueve el foco al primero (en orden del DOM). */
  function mostrarErrores(formulario, errores) {
    limpiarErrores(formulario);
    var primero = null;
    Array.prototype.forEach.call(formulario.elements, function (campo) {
      var nombre = campo.name;
      if (!nombre || !Object.prototype.hasOwnProperty.call(errores, nombre)) { return; }
      var id = 'error-' + nombre;
      var p = el('p', { 'class': 'error', id: id }, errores[nombre]);
      campo.parentNode.appendChild(p);
      campo.setAttribute('aria-invalid', 'true');
      campo.setAttribute('aria-describedby', id);
      if (!primero) { primero = campo; }
    });
    if (primero) { primero.focus(); }
  }

  /** Descarga un texto como archivo (Blob). `contenido` puede ser texto o Blob. */
  function descargar(nombre, contenido, tipoMime) {
    var blob = contenido instanceof raiz.Blob ? contenido : new raiz.Blob([contenido], { type: tipoMime });
    var url = raiz.URL.createObjectURL(blob);
    var a = el('a', { href: url, download: nombre });
    a.style.display = 'none';
    doc.body.appendChild(a);
    a.click();
    a.remove();
    raiz.setTimeout(function () { raiz.URL.revokeObjectURL(url); }, 1000);
  }

  /** Nombre de archivo seguro: solo letras, cifras, guion y guion bajo. */
  function nombreArchivoSeguro(texto) {
    return String(texto).replace(/[^A-Za-z0-9_-]+/g, '_');
  }

  function hoyISO() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var dia = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + dia;
  }

  function iniciar() {
    pintarCabecera();
    pintarPie();
    regionAvisos();
    try {
      var r = ONG.almacen.inicializar();
      if (r.restaurado) {
        mostrarAviso('Los datos guardados estaban dañados o eran incompatibles. Se han restaurado los datos iniciales.', 'info');
      }
    } catch (e) {
      mostrarAviso(e.message, 'error');
    }
  }

  ONG.ui = {
    el: el,
    mostrarAviso: mostrarAviso,
    mostrarErrores: mostrarErrores,
    limpiarErrores: limpiarErrores,
    descargar: descargar,
    nombreArchivoSeguro: nombreArchivoSeguro,
    hoyISO: hoyISO
  };

  if (doc) { iniciar(); }
})(typeof window !== 'undefined' ? window : globalThis);
