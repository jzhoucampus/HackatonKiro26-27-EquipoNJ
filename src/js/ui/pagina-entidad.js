(function (raiz) {
  'use strict';
  var ONG = raiz.ONG;
  var form = raiz.document.getElementById('form-entidad');
  var botonRestaurar = raiz.document.getElementById('restaurar-demo');

  function rellenar() {
    try {
      var entidad = ONG.almacen.leerEntidad();
      if (entidad) {
        form.elements.denominacion.value = entidad.denominacion || '';
        form.elements.nif.value = entidad.nif || '';
        form.elements.domicilio.value = entidad.domicilio || '';
        form.elements.acogidaLey49.checked = entidad.acogidaLey49 === true;
      }
    } catch (e) {
      ONG.ui.mostrarAviso(e.message, 'error');
    }
  }

  rellenar();

  botonRestaurar.addEventListener('click', function () {
    var ok = raiz.confirm('Se sustituirán la entidad, los donantes y las donaciones guardados en este navegador por los datos de demostración. ¿Desea continuar?');
    if (!ok) { return; }
    try {
      ONG.almacen.restaurarDatosDemo();
      ONG.ui.limpiarErrores(form);
      rellenar();
      ONG.ui.mostrarAviso('Se han restaurado los datos de demostración.', 'exito');
    } catch (e) {
      ONG.ui.mostrarAviso(e.message, 'error');
    }
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var datos = {
      denominacion: form.elements.denominacion.value.trim(),
      nif: ONG.formato.normalizarNif(form.elements.nif.value),
      domicilio: form.elements.domicilio.value.trim(),
      acogidaLey49: form.elements.acogidaLey49.checked
    };
    var r = ONG.validadores.validarEntidad(datos);
    if (!r.valido) {
      ONG.ui.mostrarErrores(form, r.errores);
      ONG.ui.mostrarAviso('Revise los campos marcados en el formulario.', 'error');
      return;
    }
    try {
      // Se conservan los campos de la ficha que este formulario no edita (correo, teléfono, etc.).
      ONG.almacen.guardarEntidad(Object.assign({}, ONG.almacen.leerEntidad() || {}, datos));
      ONG.ui.limpiarErrores(form);
      ONG.ui.mostrarAviso('La ficha de la entidad se ha guardado correctamente.', 'exito');
    } catch (e) {
      ONG.ui.mostrarAviso(e.message, 'error');
    }
  });
})(window);
