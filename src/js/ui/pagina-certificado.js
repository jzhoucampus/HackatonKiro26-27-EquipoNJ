(function (raiz) {
  'use strict';
  var ONG = raiz.ONG;
  var doc = raiz.document;
  var contenedor = doc.getElementById('certificado');
  var titulo = doc.querySelector('h1');
  var CLASES_ACCESIBILIDAD = ['alto-contraste', 'texto-grande', 'lectura-facil'];

  function mensaje(texto, enlaceHref, enlaceTexto) {
    contenedor.textContent = '';
    var p = ONG.ui.el('p', { 'class': 'aviso aviso-error', role: 'alert' }, texto + ' ');
    p.appendChild(ONG.ui.el('a', { href: enlaceHref }, enlaceTexto));
    contenedor.appendChild(p);
  }

  function seccion(tituloSeccion, filas) {
    var s = ONG.ui.el('section');
    s.appendChild(ONG.ui.el('h2', null, tituloSeccion));
    var dl = ONG.ui.el('dl');
    filas.forEach(function (f) {
      dl.appendChild(ONG.ui.el('dt', null, f[0]));
      dl.appendChild(ONG.ui.el('dd', null, f[1]));
    });
    s.appendChild(dl);
    return s;
  }

  function seccionTablaAnual(c) {
    var s = ONG.ui.el('section');
    s.appendChild(ONG.ui.el('h2', null, 'Donaciones del ejercicio ' + c.anio));
    var tabla = ONG.ui.el('table', { 'class': 'apilable' });
    tabla.appendChild(ONG.ui.el('caption', { 'class': 'solo-lectores' }, 'Donaciones realizadas en ' + c.anio));
    var cab = ONG.ui.el('tr');
    [['Fecha', ''], ['Importe', 'derecha'], ['Forma de pago', ''], ['Concepto', '']].forEach(function (col) {
      var th = ONG.ui.el('th', { scope: 'col' }, col[0]);
      if (col[1]) { th.setAttribute('class', col[1]); }
      cab.appendChild(th);
    });
    var thead = ONG.ui.el('thead');
    thead.appendChild(cab);
    tabla.appendChild(thead);
    var tbody = ONG.ui.el('tbody');
    c.donaciones.forEach(function (d) {
      var tr = ONG.ui.el('tr');
      tr.appendChild(ONG.ui.el('td', { 'data-etiqueta': 'Fecha' }, d.fecha));
      tr.appendChild(ONG.ui.el('td', { 'class': 'derecha', 'data-etiqueta': 'Importe' }, d.importe));
      tr.appendChild(ONG.ui.el('td', { 'data-etiqueta': 'Forma de pago' }, d.formaPago));
      tr.appendChild(ONG.ui.el('td', { 'data-etiqueta': 'Concepto' }, d.concepto || '—'));
      tbody.appendChild(tr);
    });
    tabla.appendChild(tbody);
    s.appendChild(tabla);
    s.appendChild(ONG.ui.el('p', { 'class': 'total' }, 'Importe total donado en ' + c.anio + ': ' + c.total));
    return s;
  }

  function bloqueComun(art, c) {
    art.appendChild(ONG.ui.el('h2', null, c.titulo));
    art.appendChild(ONG.ui.el('p', null, c.baseLegal));
    art.appendChild(seccion('Entidad beneficiaria', [
      ['Denominación', c.entidad.denominacion],
      ['NIF', c.entidad.nif],
      ['Domicilio', c.entidad.domicilio]
    ]));
    art.appendChild(ONG.ui.el('p', null, c.entidadBeneficiaria));
    art.appendChild(seccion('Donante', [
      ['Nombre', c.donante.nombre],
      ['NIF', c.donante.nif],
      ['Domicilio', c.donante.domicilio]
    ]));
  }

  var NS_SVG = 'http://www.w3.org/2000/svg';
  function svg(nombre, atributos) {
    var e = doc.createElementNS(NS_SVG, nombre);
    Object.keys(atributos || {}).forEach(function (k) { e.setAttribute(k, atributos[k]); });
    return e;
  }
  /** Sello institucional circular con el puente de la entidad y el nombre de la fundación. */
  function crearSello() {
    var s = svg('svg', { 'class': 'sello', viewBox: '0 0 120 120', width: '120', height: '120', role: 'img',
      'aria-label': 'Sello de la Fundación Puente Solidario Aragón' });
    s.appendChild(svg('circle', { cx: '60', cy: '60', r: '57', fill: 'none', stroke: 'currentColor', 'stroke-width': '3' }));
    s.appendChild(svg('circle', { cx: '60', cy: '60', r: '35', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5' }));
    var defs = svg('defs');
    defs.appendChild(svg('path', { id: 'sello-arco', d: 'M 60 60 m -46 0 a 46 46 0 1 1 92 0 a 46 46 0 1 1 -92 0' }));
    s.appendChild(defs);
    var texto = svg('text', { fill: 'currentColor', 'font-size': '10.5', 'font-weight': '700', 'font-family': 'Arial, sans-serif', 'letter-spacing': '0.6' });
    var ruta = svg('textPath', { href: '#sello-arco', startOffset: '0' });
    ruta.textContent = 'FUNDACIÓN PUENTE SOLIDARIO ARAGÓN · ';
    texto.appendChild(ruta);
    s.appendChild(texto);
    s.appendChild(svg('path', { d: 'M38 68 Q60 36 82 68 M38 68 H82 M49 68 V58 M60 68 V52 M71 68 V58', fill: 'none',
      stroke: 'currentColor', 'stroke-width': '3', 'stroke-linecap': 'round' }));
    s.appendChild(svg('path', { d: 'M38 78 Q45 73 52 78 T66 78 T82 78', fill: 'none', stroke: 'currentColor',
      'stroke-width': '2.5', 'stroke-linecap': 'round' }));
    return s;
  }
  function bloqueValidacion(art, claveVerificacion) {
    var caja = ONG.ui.el('div', { 'class': 'validacion' });
    caja.appendChild(crearSello());
    var datos = ONG.ui.el('div', { 'class': 'validacion-datos' });
    datos.appendChild(ONG.ui.el('p', { 'class': 'validacion-entidad' }, 'Fundación Puente Solidario Aragón'));
    datos.appendChild(ONG.ui.el('p', { 'class': 'validacion-etiqueta' }, 'Código seguro de verificación (CSV)'));
    datos.appendChild(ONG.ui.el('p', { 'class': 'validacion-codigo' }, ONG.certificado.codigoVerificacion(claveVerificacion)));
    datos.appendChild(ONG.ui.el('p', { 'class': 'validacion-nota' }, 'Código ficticio de demostración, generado a partir del identificador del certificado.'));
    caja.appendChild(datos);
    art.appendChild(caja);
  }
  function pie(art, c) {
    art.appendChild(ONG.ui.el('p', null, c.destino));
    art.appendChild(ONG.ui.el('p', null, c.irrevocabilidad));
    art.appendChild(ONG.ui.el('p', null, 'Fecha de emisión: ' + c.fechaEmision));
  }

  function crearArticulo(c, esAnual, claveVerificacion) {
    var art = ONG.ui.el('article', { 'class': 'certificado' });
    bloqueComun(art, c);
    if (esAnual) {
      art.appendChild(seccionTablaAnual(c));
    } else {
      var filas = [
        ['Fecha', c.donacion.fecha],
        ['Importe', c.donacion.importe],
        ['Forma de pago', c.donacion.formaPago]
      ];
      if (c.donacion.concepto) { filas.push(['Concepto', c.donacion.concepto]); }
      art.appendChild(seccion('Donación', filas));
    }
    pie(art, c);
    bloqueValidacion(art, claveVerificacion);
    return art;
  }

  /**
   * Genera el PDF con html2pdf.js ignorando los modos de accesibilidad (fondo blanco, texto negro).
   * El certificado se rasteriza completo y se encaja, sin deformarlo, en una sola página A4
   * (210 × 297 mm con 10 mm de margen), centrado horizontalmente.
   */
  function descargarPdf(elemento, nombreArchivo) {
    if (typeof raiz.html2pdf !== 'function') {
      ONG.ui.mostrarAviso('No se ha podido cargar la librería de generación de PDF. Compruebe su conexión a Internet o utilice la opción Imprimir.', 'error');
      return;
    }
    ONG.ui.mostrarAviso('Generando el PDF…', 'info');
    var MARGEN = 10;
    var ANCHO_UTIL = 210 - 2 * MARGEN;
    var ALTO_UTIL = 297 - 2 * MARGEN;
    var opciones = {
      margin: MARGEN,
      filename: nombreArchivo,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        backgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: 0,
        onclone: function (clon) {
          CLASES_ACCESIBILIDAD.forEach(function (clase) { clon.documentElement.classList.remove(clase); });
          // Evita que los márgenes del artículo desplacen el contenido fuera de la página.
          Array.prototype.forEach.call(clon.querySelectorAll('.certificado'), function (articulo) {
            articulo.style.margin = '0';
            articulo.style.maxWidth = 'none';
            // En el ancho del PDF, los importes no se parten y las celdas se alinean arriba.
            Array.prototype.forEach.call(articulo.querySelectorAll('th, td'), function (celda) {
              celda.style.verticalAlign = 'top';
              if (celda.classList.contains('derecha')) { celda.style.whiteSpace = 'nowrap'; }
            });
          });
        }
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    // html2canvas mide sobre el documento real: se desactivan los modos de accesibilidad mientras se genera.
    var raizHtml = doc.documentElement;
    var modosActivos = CLASES_ACCESIBILIDAD.filter(function (c) { return raizHtml.classList.contains(c); });
    modosActivos.forEach(function (c) { raizHtml.classList.remove(c); });
    function restaurarModos() {
      modosActivos.forEach(function (c) { raizHtml.classList.add(c); });
    }
    function fallo() {
      restaurarModos();
      ONG.ui.mostrarAviso('No se ha podido generar el PDF. Inténtelo de nuevo o utilice la opción Imprimir.', 'error');
    }
    raiz.scrollTo(0, 0);
    try {
      raiz.html2pdf().set(opciones).from(elemento).toCanvas().get('canvas').then(function (lienzo) {
        // Lienzo con la proporción exacta del área útil de la página; el certificado se encaja
        // dentro sin deformarse y centrado, así html2pdf genera una única página A4.
        var ancho = lienzo.width;
        var alto = Math.floor(ancho * ALTO_UTIL / ANCHO_UTIL) - 2;
        var escala = Math.min(1, alto / lienzo.height);
        var pagina = doc.createElement('canvas');
        pagina.width = ancho;
        pagina.height = alto;
        var ctx = pagina.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, ancho, alto);
        var w = Math.round(lienzo.width * escala);
        var h = Math.round(lienzo.height * escala);
        ctx.drawImage(lienzo, Math.round((ancho - w) / 2), 0, w, h);
        return raiz.html2pdf().set(opciones).from(pagina, 'canvas').save();
      }).then(function () {
        restaurarModos();
        ONG.ui.mostrarAviso('El PDF se ha generado correctamente.', 'exito');
      }).catch(fallo);
    } catch (e) {
      fallo();
    }
  }
  function formularioAnual(donanteId, anioActual) {
    var form = ONG.ui.el('form', { method: 'get', action: 'certificado.html', 'class': 'filtros no-imprimir', novalidate: '' });
    form.appendChild(ONG.ui.el('input', { type: 'hidden', name: 'donante', value: donanteId }));
    var campo = ONG.ui.el('div', { 'class': 'campo' });
    campo.appendChild(ONG.ui.el('label', { 'for': 'anio-certificado' }, 'Certificado anual de este donante: ejercicio'));
    var sel = ONG.ui.el('select', { id: 'anio-certificado', name: 'anio' });
    ONG.certificado.ANIOS_CERTIFICADO.forEach(function (a) {
      var o = ONG.ui.el('option', { value: String(a) }, String(a));
      if (a === anioActual) { o.selected = true; }
      sel.appendChild(o);
    });
    campo.appendChild(sel);
    form.appendChild(campo);
    form.appendChild(ONG.ui.el('div', null)).appendChild(ONG.ui.el('button', { type: 'submit' }, 'Emitir certificado anual'));
    return form;
  }

  function pintar(c, esAnual, donanteId, nombrePdf, descargarYa, claveVerificacion) {
    contenedor.textContent = '';
    var art = crearArticulo(c, esAnual, claveVerificacion);
    contenedor.appendChild(art);
    var acciones = ONG.ui.el('div', { 'class': 'acciones no-imprimir' });
    var imprimir = ONG.ui.el('button', { type: 'button', id: 'imprimir' }, 'Imprimir');
    imprimir.addEventListener('click', function () { raiz.print(); });
    acciones.appendChild(imprimir);
    var pdf = ONG.ui.el('button', { type: 'button', id: 'descargar-pdf' }, 'Descargar PDF');
    pdf.addEventListener('click', function () { descargarPdf(art, nombrePdf); });
    acciones.appendChild(pdf);
    acciones.appendChild(ONG.ui.el('a', { 'class': 'boton', href: 'donaciones.html' }, 'Volver a donaciones'));
    contenedor.appendChild(acciones);
    contenedor.appendChild(formularioAnual(donanteId, esAnual ? c.anio : ONG.certificado.ANIOS_CERTIFICADO[0]));
    if (descargarYa) { descargarPdf(art, nombrePdf); }
  }

  function emitirIndividual(params, entidad) {
    var id = params.get('id');
    var donacion = id ? ONG.almacen.obtenerDonacion(id) : null;
    if (!donacion) {
      mensaje('No se ha encontrado la donación solicitada.', 'donaciones.html', 'Volver al listado de donaciones');
      return;
    }
    var donante = ONG.almacen.obtenerDonante(donacion.donanteId);
    if (!donante) {
      mensaje('No se ha encontrado el donante de esta donación.', 'donantes.html', 'Ir a donantes');
      return;
    }
    pintar(
      ONG.certificado.construir(entidad, donante, donacion, ONG.ui.hoyISO()),
      false,
      donante.id,
      'certificado-' + ONG.ui.nombreArchivoSeguro(donacion.id) + '.pdf',
      params.get('descargar') === '1',
      'donacion:' + donacion.id
    );
  }

  function emitirAnual(params, entidad) {
    var donante = ONG.almacen.obtenerDonante(params.get('donante'));
    var anio = parseInt(params.get('anio'), 10);
    if (!donante) {
      mensaje('No se ha encontrado el donante solicitado.', 'donantes.html', 'Ir a donantes');
      return;
    }
    if (!ONG.certificado.esAnioValido(anio)) {
      mensaje('El ejercicio debe ser ' + ONG.certificado.ANIOS_CERTIFICADO.join(' o ') + '.', 'donaciones.html', 'Volver a donaciones');
      return;
    }
    var delAnio = ONG.certificado.donacionesDelAnio(ONG.almacen.listarDonaciones(), donante.id, anio);
    if (delAnio.length === 0) {
      mensaje(donante.nombre + ' no tiene donaciones registradas en ' + anio + '.', 'donaciones.html', 'Volver a donaciones');
      return;
    }
    titulo.textContent = 'Certificado anual de donaciones';
    pintar(
      ONG.certificado.construirAnual(entidad, donante, delAnio, anio, ONG.ui.hoyISO()),
      true,
      donante.id,
      'certificado-anual-' + anio + '-' + ONG.ui.nombreArchivoSeguro(donante.id) + '.pdf',
      params.get('descargar') === '1',
      'anual:' + donante.id + ':' + anio
    );
  }

  try {
    var params = new URLSearchParams(raiz.location.search);
    var entidad = ONG.almacen.leerEntidad();
    var comprobacion = ONG.certificado.puedeEmitirse(entidad);
    if (!comprobacion.ok) {
      mensaje(comprobacion.motivo, 'entidad.html', 'Ir a la ficha de la entidad');
    } else if (params.get('donante')) {
      emitirAnual(params, entidad);
    } else {
      emitirIndividual(params, entidad);
    }
  } catch (e) {
    ONG.ui.mostrarAviso(e.message, 'error');
  }
})(window);
