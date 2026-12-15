(function (raiz) {
  'use strict';
  var ONG = raiz.ONG;
  var doc = raiz.document;
  var form = doc.getElementById('form-donacion');
  var selector = doc.getElementById('donanteId');
  var formaPago = doc.getElementById('formaPago');
  var cuerpo = doc.getElementById('lista-donaciones');
  var vacio = doc.getElementById('donaciones-vacio');
  var tabla = doc.getElementById('tabla-donaciones');
  var sinDonantes = doc.getElementById('sin-donantes');
  var enviar = doc.getElementById('enviar-donacion');
  var formAnual = doc.getElementById('form-anual');
  var selectorAnual = doc.getElementById('donante-anual');
  var anioAnual = doc.getElementById('anio-anual');

  function leer(fn, porDefecto) {
    try {
      return fn();
    } catch (e) {
      ONG.ui.mostrarAviso(e.message, 'error');
      return porDefecto;
    }
  }

  function pintarSelector(donantes) {
    selector.textContent = '';
    selector.appendChild(ONG.ui.el('option', { value: '' }, 'Seleccione un donante'));
    donantes.forEach(function (d) {
      selector.appendChild(ONG.ui.el('option', { value: d.id }, d.nombre + ' (' + d.nif + ')'));
    });
    var sin = donantes.length === 0;
    sinDonantes.hidden = !sin;
    enviar.disabled = sin;
    Array.prototype.forEach.call(form.elements, function (c) {
      if (c !== enviar) { c.disabled = sin; }
    });
  }

  function pintarFormularioAnual(donantes) {
    selectorAnual.textContent = '';
    selectorAnual.appendChild(ONG.ui.el('option', { value: '' }, 'Seleccione un donante'));
    donantes.forEach(function (d) {
      selectorAnual.appendChild(ONG.ui.el('option', { value: d.id }, d.nombre));
    });
    anioAnual.textContent = '';
    ONG.certificado.ANIOS_CERTIFICADO.forEach(function (a) {
      anioAnual.appendChild(ONG.ui.el('option', { value: String(a) }, String(a)));
    });
    var sin = donantes.length === 0;
    Array.prototype.forEach.call(formAnual.elements, function (c) { c.disabled = sin; });
  }

  function pintarFormasPago() {
    formaPago.textContent = '';
    formaPago.appendChild(ONG.ui.el('option', { value: '' }, 'Seleccione una forma de pago'));
    ONG.validadores.FORMAS_DE_PAGO.forEach(function (f) {
      formaPago.appendChild(ONG.ui.el('option', { value: f }, f));
    });
  }

  function pintarLista() {
    var donantes = leer(ONG.almacen.listarDonantes, []);
    var donaciones = leer(ONG.almacen.listarDonaciones, []);
    cuerpo.textContent = '';
    donaciones.forEach(function (d) {
      var donante = null;
      donantes.forEach(function (x) { if (x.id === d.donanteId) { donante = x; } });
      var tr = ONG.ui.el('tr');
      tr.appendChild(ONG.ui.el('td', { 'data-etiqueta': 'Fecha' }, ONG.formato.isoAFechaEs(d.fecha)));
      tr.appendChild(ONG.ui.el('td', { 'data-etiqueta': 'Donante' }, donante ? donante.nombre : 'Donante desconocido'));
      tr.appendChild(ONG.ui.el('td', { 'class': 'derecha', 'data-etiqueta': 'Importe' }, ONG.formato.centimosAEuros(d.importeCentimos)));
      tr.appendChild(ONG.ui.el('td', { 'data-etiqueta': 'Forma de pago' }, d.formaPago));
      var td = ONG.ui.el('td', { 'data-etiqueta': 'Certificado' });
      var nombreDonante = donante ? donante.nombre : 'donante desconocido';
      var etiquetaDonacion = ' de ' + nombreDonante + ' del ' + ONG.formato.isoAFechaEs(d.fecha);
      var acciones = ONG.ui.el('div', { 'class': 'fila-acciones' });
      acciones.appendChild(ONG.ui.el('a', {
        'class': 'boton',
        href: 'certificado.html?id=' + encodeURIComponent(d.id),
        'aria-label': 'Emitir certificado' + etiquetaDonacion
      }, 'Emitir certificado'));
      acciones.appendChild(ONG.ui.el('a', {
        'class': 'boton',
        href: 'certificado.html?id=' + encodeURIComponent(d.id) + '&descargar=1',
        'aria-label': 'Descargar PDF' + etiquetaDonacion
      }, 'Descargar PDF'));
      td.appendChild(acciones);
      tr.appendChild(td);
      cuerpo.appendChild(tr);
    });
    var hay = donaciones.length > 0;
    tabla.hidden = !hay;
    vacio.hidden = hay;
    return donantes;
  }

  formAnual.addEventListener('submit', function (ev) {
    if (!selectorAnual.value) {
      ev.preventDefault();
      ONG.ui.mostrarAviso('Seleccione un donante para emitir el certificado anual.', 'error');
      selectorAnual.focus();
    }
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var datos = {
      donanteId: form.elements.donanteId.value,
      fecha: form.elements.fecha.value,
      importe: form.elements.importe.value,
      formaPago: form.elements.formaPago.value
    };
    var donantes = leer(ONG.almacen.listarDonantes, []);
    var r = ONG.validadores.validarDonacion(datos, donantes, ONG.ui.hoyISO());
    if (!r.valido) {
      ONG.ui.mostrarErrores(form, r.errores);
      ONG.ui.mostrarAviso('Revise los campos marcados en el formulario.', 'error');
      return;
    }
    try {
      ONG.almacen.crearDonacion({
        donanteId: datos.donanteId,
        fecha: datos.fecha.trim(),
        importeCentimos: ONG.formato.eurosACentimos(datos.importe),
        formaPago: datos.formaPago
      });
    } catch (e) {
      ONG.ui.mostrarAviso(e.message, 'error');
      return;
    }
    form.reset();
    ONG.ui.limpiarErrores(form);
    pintarLista();
    ONG.ui.mostrarAviso('La donación se ha registrado correctamente.', 'exito');
  });

  pintarFormasPago();
  var donantesIniciales = pintarLista();
  pintarSelector(donantesIniciales);
  pintarFormularioAnual(donantesIniciales);
  form.elements.fecha.max = ONG.ui.hoyISO();
})(window);
