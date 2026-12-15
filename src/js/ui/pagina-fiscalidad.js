(function (raiz) {
  'use strict';
  var ONG = raiz.ONG;
  var doc = raiz.document;
  var selector = doc.getElementById('ejercicio');
  var cuerpo = doc.getElementById('lista-fiscal');
  var tabla = doc.getElementById('tabla-fiscal');
  var vacio = doc.getElementById('fiscal-vacio');
  var botonCsv = doc.getElementById('exportar-182');
  var euros = ONG.formato.centimosAEuros;

  function leer() {
    try {
      return {
        entidad: ONG.almacen.leerEntidad(),
        donantes: ONG.almacen.listarDonantes(),
        donaciones: ONG.almacen.listarDonaciones()
      };
    } catch (e) {
      ONG.ui.mostrarAviso(e.message, 'error');
      return { entidad: null, donantes: [], donaciones: [] };
    }
  }

  function ejercicioActual() {
    return parseInt(selector.value, 10);
  }

  function celda(texto, etiqueta, clase) {
    var atributos = { 'data-etiqueta': etiqueta };
    if (clase) { atributos['class'] = clase; }
    return ONG.ui.el('td', atributos, texto);
  }

  function describirCalculo(r) {
    var c = r.calculo;
    var partes = ['80 % de ' + euros(c.primerTramo)];
    if (c.resto > 0) { partes.push(c.porcentajeResto + ' % de ' + euros(c.resto)); }
    return partes.join(' + ');
  }

  function pintar() {
    var datos = leer();
    var filas = ONG.fiscalidad.resumenPorDonante(datos.donantes, datos.donaciones, ejercicioActual());
    cuerpo.textContent = '';
    filas.forEach(function (r) {
      var tr = ONG.ui.el('tr');
      tr.appendChild(celda(r.donante.nombre, 'Donante'));
      tr.appendChild(celda(r.juridica ? 'Persona jurídica' : 'Persona física', 'Tipo'));
      tr.appendChild(celda(euros(r.total), 'Total donado', 'derecha'));
      tr.appendChild(celda(r.recurrente ? 'Sí' : 'No', 'Recurrente'));
      if (r.juridica) {
        tr.appendChild(celda('No aplica', 'Deducción estimada', 'derecha'));
        tr.appendChild(celda('Tributa por el Impuesto sobre Sociedades', 'Cálculo'));
      } else {
        tr.appendChild(celda(euros(r.calculo.deduccion), 'Deducción estimada', 'derecha'));
        tr.appendChild(celda(describirCalculo(r), 'Cálculo'));
      }
      cuerpo.appendChild(tr);
    });
    var hay = filas.length > 0;
    tabla.hidden = !hay;
    vacio.hidden = hay;
    botonCsv.disabled = !hay;
  }

  botonCsv.addEventListener('click', function () {
    var datos = leer();
    var ejercicio = ejercicioActual();
    if (ONG.fiscalidad.resumenPorDonante(datos.donantes, datos.donaciones, ejercicio).length === 0) {
      ONG.ui.mostrarAviso('No hay donaciones en el ejercicio seleccionado para exportar.', 'error');
      return;
    }
    if (!datos.entidad || !datos.entidad.nif) {
      ONG.ui.mostrarAviso('La ficha de la entidad no tiene NIF. Complétela en la sección Entidad.', 'error');
      return;
    }
    var csv = ONG.fiscalidad.generarCsvModelo182(datos.entidad, datos.donantes, datos.donaciones, ejercicio);
    // La marca BOM permite que Excel interprete correctamente las tildes.
    ONG.ui.descargar('modelo182-' + ejercicio + '.csv', '\uFEFF' + csv, 'text/csv;charset=utf-8');
    ONG.ui.mostrarAviso('Se ha exportado el CSV del Modelo 182 del ejercicio ' + ejercicio + '.', 'exito');
  });

  selector.addEventListener('change', pintar);

  ONG.certificado.ANIOS_CERTIFICADO.forEach(function (a) {
    selector.appendChild(ONG.ui.el('option', { value: String(a) }, String(a)));
  });
  pintar();
})(window);
