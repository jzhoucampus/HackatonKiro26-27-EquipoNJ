/*
 * Barra de accesibilidad activa: alto contraste, texto +125 %, lectura fácil y lectura en voz alta.
 * Las preferencias visuales se guardan en sessionStorage (clave ong.accesibilidad) y se mantienen al navegar entre páginas.
 */
(function (raiz) {
  'use strict';

  var ONG = raiz.ONG = raiz.ONG || {};
  var doc = raiz.document;
  if (!doc) { return; }

  var CLAVE = 'ong.accesibilidad';
  var MODOS = {
    contraste: { clase: 'alto-contraste', texto: 'Alto contraste' },
    texto: { clase: 'texto-grande', texto: 'Aumentar texto (+125 %)' },
    facil: { clase: 'lectura-facil', texto: 'Lectura fácil' }
  };
  var TEXTO_ESCUCHAR = 'Escuchar pantalla en voz alta';
  var TEXTO_DETENER = 'Detener lectura';

  var botones = {};
  var botonVoz = null;
  var leyendo = false;

  function leerPreferencias() {
    try {
      var v = JSON.parse(raiz.sessionStorage.getItem(CLAVE) || '{}');
      return v && typeof v === 'object' ? v : {};
    } catch (e) {
      return {};
    }
  }

  function guardarPreferencias(p) {
    try {
      raiz.sessionStorage.setItem(CLAVE, JSON.stringify(p));
    } catch (e) {
      // Sin almacenamiento: el modo sigue activo en esta página.
    }
  }

  function aplicar(modo, activo) {
    doc.documentElement.classList.toggle(MODOS[modo].clase, activo);
    if (botones[modo]) { botones[modo].setAttribute('aria-pressed', activo ? 'true' : 'false'); }
  }

  function alternar(modo) {
    var activo = !doc.documentElement.classList.contains(MODOS[modo].clase);
    aplicar(modo, activo);
    var p = leerPreferencias();
    p[modo] = activo;
    guardarPreferencias(p);
  }

  function hayVoz() {
    return !!(raiz.speechSynthesis && raiz.SpeechSynthesisUtterance);
  }

  function marcarLectura(activa) {
    leyendo = activa;
    if (botonVoz) {
      botonVoz.setAttribute('aria-pressed', activa ? 'true' : 'false');
      botonVoz.textContent = activa ? TEXTO_DETENER : TEXTO_ESCUCHAR;
    }
  }

  function detenerLectura() {
    if (hayVoz()) { raiz.speechSynthesis.cancel(); }
    marcarLectura(false);
  }

  function elegirVozEspanola() {
    var voces = raiz.speechSynthesis.getVoices() || [];
    for (var i = 0; i < voces.length; i++) {
      if (/^es(-|_|$)/i.test(voces[i].lang)) { return voces[i]; }
    }
    return null;
  }

  // Los textos largos se trocean porque algunos navegadores cortan las locuciones extensas.
  function trocear(texto) {
    var trozos = [];
    texto.split(/\n+/).forEach(function (linea) {
      var l = linea.trim();
      while (l.length > 180) {
        var corte = l.lastIndexOf(' ', 180);
        if (corte < 60) { corte = 180; }
        trozos.push(l.slice(0, corte));
        l = l.slice(corte).trim();
      }
      if (l) { trozos.push(l); }
    });
    return trozos;
  }

  function textoDePantalla() {
    var partes = [];
    var avisos = doc.getElementById('avisos');
    if (avisos && avisos.innerText) { partes.push(avisos.innerText); }
    var main = doc.querySelector('main');
    if (main) { partes.push(main.innerText); }
    return partes.join('\n');
  }

  function alternarLectura() {
    if (!hayVoz()) {
      ONG.ui && ONG.ui.mostrarAviso('Su navegador no admite la lectura en voz alta.', 'error');
      return;
    }
    if (leyendo) {
      detenerLectura();
      return;
    }
    var trozos = trocear(textoDePantalla());
    if (trozos.length === 0) {
      ONG.ui && ONG.ui.mostrarAviso('No hay texto que leer en esta pantalla.', 'info');
      return;
    }
    raiz.speechSynthesis.cancel();
    var voz = elegirVozEspanola();
    trozos.forEach(function (t, i) {
      var u = new raiz.SpeechSynthesisUtterance(t);
      u.lang = 'es-ES';
      if (voz) { u.voice = voz; }
      if (i === trozos.length - 1) {
        u.onend = function () { marcarLectura(false); };
      }
      u.onerror = function (ev) {
        // Las cancelaciones propias (detener o reiniciar la lectura) no deben cambiar el estado.
        if (ev && (ev.error === 'canceled' || ev.error === 'interrupted')) { return; }
        marcarLectura(false);
      };
      raiz.speechSynthesis.speak(u);
    });
    marcarLectura(true);
  }

  function crearBoton(texto, alPulsar) {
    var b = doc.createElement('button');
    b.type = 'button';
    b.textContent = texto;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', alPulsar);
    return b;
  }

  function crearBarra() {
    var barra = doc.createElement('div');
    barra.className = 'barra-accesibilidad no-imprimir';
    barra.setAttribute('role', 'region');
    barra.setAttribute('aria-label', 'Barra de accesibilidad');

    Object.keys(MODOS).forEach(function (modo) {
      botones[modo] = crearBoton(MODOS[modo].texto, function () { alternar(modo); });
      barra.appendChild(botones[modo]);
    });

    botonVoz = crearBoton(TEXTO_ESCUCHAR, alternarLectura);
    barra.appendChild(botonVoz);
    if (!hayVoz()) {
      botonVoz.disabled = true;
      botonVoz.title = 'Su navegador no admite la lectura en voz alta.';
    }

    var cabecera = doc.querySelector('header');
    doc.body.insertBefore(barra, cabecera || doc.body.firstChild);
    return barra;
  }

  function iniciar() {
    crearBarra();
    var p = leerPreferencias();
    Object.keys(MODOS).forEach(function (modo) { aplicar(modo, p[modo] === true); });
    raiz.addEventListener('pagehide', detenerLectura);
  }

  ONG.accesibilidad = {
    MODOS: MODOS,
    detenerLectura: detenerLectura
  };

  iniciar();
})(typeof window !== 'undefined' ? window : globalThis);
