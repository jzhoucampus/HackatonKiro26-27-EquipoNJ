(function (raiz) {
  'use strict';
  var ONG = raiz.ONG;
  var doc = raiz.document;
  var form = doc.getElementById('form-donante');
  var cuerpo = doc.getElementById('lista-donantes');
  var vacio = doc.getElementById('donantes-vacio');
  var tabla = doc.getElementById('tabla-donantes');
  var botonNif = doc.getElementById('alternar-nif');
  var nifVisibles = false;

  /** 00000001T -> ***0001** (se ocultan 3 caracteres iniciales y 2 finales). */
  function enmascararNif(nif) {
    var n = String(nif || '');
    if (n.length < 9) { return '*'.repeat(n.length); }
    return '***' + n.slice(3, 7) + '**';
  }

  function exportarDonante(d) {
    var donaciones = [];
    try {
      donaciones = ONG.almacen.listarDonaciones().filter(function (x) { return x.donanteId === d.id; });
    } catch (e) {
      ONG.ui.mostrarAviso(e.message, 'error');
      return;
    }
    var datos = {
      exportadoEl: ONG.ui.hoyISO(),
      donante: d,
      donaciones: donaciones
    };
    ONG.ui.descargar('donante-' + ONG.ui.nombreArchivoSeguro(d.id) + '.json', JSON.stringify(datos, null, 2), 'application/json;charset=utf-8');
    ONG.ui.mostrarAviso('Se han exportado los datos de ' + d.nombre + ' en formato JSON.', 'exito');
  }

  function celda(texto, etiqueta) {
    var td = ONG.ui.el('td', { 'data-etiqueta': etiqueta }, texto);
    return td;
  }

  function pintarLista() {
    var donantes = [];
    try {
      donantes = ONG.almacen.listarDonantes();
    } catch (e) {
      ONG.ui.mostrarAviso(e.message, 'error');
    }
    cuerpo.textContent = '';
    donantes.forEach(function (d) {
      var tr = ONG.ui.el('tr');
      tr.appendChild(celda(d.nombre, 'Nombre'));
      var tdNif = celda(nifVisibles ? d.nif : enmascararNif(d.nif), 'NIF');
      tr.appendChild(tdNif);
      tr.appendChild(celda(d.domicilio, 'Domicilio'));
      tr.appendChild(celda(d.email || '—', 'Correo electrónico'));
      var tdAcc = celda('', 'Acciones');
      var exportar = ONG.ui.el('button', { type: 'button', 'aria-label': 'Exportar datos de ' + d.nombre + ' en JSON' }, 'Exportar JSON');
      exportar.addEventListener('click', function () { exportarDonante(d); });
      tdAcc.appendChild(exportar);
      tr.appendChild(tdAcc);
      cuerpo.appendChild(tr);
    });
    var hay = donantes.length > 0;
    tabla.hidden = !hay;
    vacio.hidden = hay;
  }

  botonNif.addEventListener('click', function () {
    nifVisibles = !nifVisibles;
    botonNif.setAttribute('aria-pressed', nifVisibles ? 'true' : 'false');
    botonNif.textContent = nifVisibles ? 'Ocultar NIF' : 'Mostrar NIF';
    pintarLista();
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var datos = {
      nombre: form.elements.nombre.value.trim(),
      nif: ONG.formato.normalizarNif(form.elements.nif.value),
      domicilio: form.elements.domicilio.value.trim(),
      email: form.elements.email.value.trim(),
      consentimientoRgpd: form.elements.consentimientoRgpd.checked
    };
    var existentes = [];
    try {
      existentes = ONG.almacen.listarDonantes();
    } catch (e) {
      ONG.ui.mostrarAviso(e.message, 'error');
      return;
    }
    var r = ONG.validadores.validarDonante(datos, existentes);
    if (!r.valido) {
      ONG.ui.mostrarErrores(form, r.errores);
      ONG.ui.mostrarAviso('Revise los campos marcados en el formulario.', 'error');
      return;
    }
    try {
      ONG.almacen.crearDonante(datos);
    } catch (e) {
      ONG.ui.mostrarAviso(e.message, 'error'); // los datos se conservan en pantalla
      return;
    }
    form.reset();
    ONG.ui.limpiarErrores(form);
    pintarLista();
    ONG.ui.mostrarAviso('El donante se ha registrado correctamente.', 'exito');
  });

  pintarLista();
})(window);
