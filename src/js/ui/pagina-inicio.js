/*
 * Portada: indicadores de impacto calculados desde localStorage y calculadora de impacto y desgravación.
 * Los textos se insertan siempre con textContent.
 */
(function (raiz) {
  'use strict';
  var ONG = raiz.ONG;
  var doc = raiz.document;

  // Proyecto que financia cada importe rápido (datos ficticios de demostración).
  var PROYECTOS = {
    25: 'material escolar completo para un niño o una niña durante un trimestre (programa Aprender Juntos)',
    50: 'un mes de clases de refuerzo educativo para un menor en riesgo de exclusión (programa Aprender Juntos)',
    150: 'un taller de búsqueda de empleo para un grupo de 6 personas desempleadas (programa Puentes al Empleo)',
    250: 'una beca de formación profesional para una persona joven (programa Puentes al Empleo)'
  };

  function texto(id, valor) {
    var e = doc.getElementById(id);
    if (e) { e.textContent = valor; }
  }

  function pintarIndicadores() {
    try {
      var donaciones = ONG.almacen.listarDonaciones();
      var entidad = ONG.almacen.leerEntidad();
      var total = donaciones.reduce(function (s, d) { return s + d.importeCentimos; }, 0);
      var donantes = {};
      donaciones.forEach(function (d) { donantes[d.donanteId] = true; });
      // Cada donación admite su certificado individual si la entidad cumple los requisitos de la Ley 49/2002.
      var certificados = ONG.certificado.puedeEmitirse(entidad).ok ? donaciones.length : 0;
      texto('kpi-total', ONG.formato.centimosAEuros(total));
      texto('kpi-donantes', String(Object.keys(donantes).length));
      texto('kpi-certificados', String(certificados));
    } catch (e) {
      ONG.ui.mostrarAviso(e.message, 'error');
    }
  }

  function parrafo(clase, contenido) {
    var p = ONG.ui.el('p', clase ? { 'class': clase } : null, contenido);
    return p;
  }

  function mostrarResultado(euros) {
    var salida = doc.getElementById('resultado-calculo');
    var centimos = euros * 100;
    var calculo = ONG.fiscalidad.calcularDeduccion(centimos, false);
    var f = ONG.formato.centimosAEuros;
    salida.textContent = '';
    salida.appendChild(parrafo('destacado', 'Con ' + f(centimos) + ' financia ' + PROYECTOS[euros] + '.'));
    salida.appendChild(parrafo('', 'Hacienda le devuelve en el IRPF:'));
    salida.appendChild(parrafo('devuelve', f(calculo.deduccion)));
    salida.appendChild(parrafo('', 'Coste real de su donación: ' + f(centimos - calculo.deduccion) + '.'));
    salida.appendChild(parrafo('nota', 'Estimación orientativa para personas físicas: 80 % hasta 250 €. No es asesoramiento fiscal.'));
  }

  function iniciarCalculadora() {
    var botones = doc.querySelectorAll('.importes button[data-importe]');
    Array.prototype.forEach.call(botones, function (b) {
      b.addEventListener('click', function () {
        var euros = parseInt(b.getAttribute('data-importe'), 10);
        if (!PROYECTOS[euros]) { return; }
        Array.prototype.forEach.call(botones, function (o) {
          o.setAttribute('aria-pressed', o === b ? 'true' : 'false');
        });
        mostrarResultado(euros);
      });
    });
  }

  pintarIndicadores();
  iniciarCalculadora();
})(window);
