/*
 * Simulador de deducción en el IRPF y exportación orientativa del Modelo 182. Sin dependencias del DOM.
 *
 * Reglas del simulador (estimación orientativa, no asesoramiento fiscal):
 *  - 80 % sobre los primeros 250 € donados en el ejercicio.
 *  - 40 % sobre el resto, o 45 % si el donante es recurrente.
 *  - Recurrente: el donante ya había donado a la entidad en algún ejercicio anterior.
 *  - El IRPF solo afecta a personas físicas. Las personas jurídicas tributan por el Impuesto
 *    sobre Sociedades y no se calculan aquí.
 * Todos los importes son céntimos enteros.
 */
(function (raiz) {
  'use strict';

  var ONG = raiz.ONG = raiz.ONG || {};

  function obtenerFormato() {
    if (ONG.formato) { return ONG.formato; }
    if (typeof require === 'function') { return require('./formato.js'); }
    throw new Error('ONG.formato no está cargado: incluya formato.js antes de fiscalidad.js');
  }

  var LIMITE_TRAMO_CENTIMOS = 25000;
  var PORCENTAJE_TRAMO_1 = 80;
  var PORCENTAJE_RESTO = 40;
  var PORCENTAJE_RESTO_RECURRENTE = 45;

  var COLUMNAS_MODELO_182 = [
    'Ejercicio',
    'NIF declarante',
    'NIF donante',
    'NIF representante legal',
    'Apellidos y nombre o razón social del donante',
    'Código de provincia',
    'Clave',
    'Porcentaje de deducción',
    'Importe del donativo',
    'Donativo en especie',
    'Deducción comunidad autónoma',
    'NIF entidad comunidad autónoma',
    'Porcentaje deducción comunidad autónoma',
    'Naturaleza del donante',
    'Revocación',
    'Ejercicio de la revocación',
    'Tipo de bien',
    'Identificación del bien',
    'Recurrencia de donativos'
  ];

  function anioDe(fechaIso) {
    var m = /^(\d{4})-\d{2}-\d{2}$/.exec(String(fechaIso == null ? '' : fechaIso));
    return m ? parseInt(m[1], 10) : null;
  }

  /** Persona jurídica si lo indica el donante; si no, se deduce de la letra inicial del NIF. */
  function esPersonaJuridica(donante) {
    if (donante && typeof donante.tipo === 'string') {
      return /jur[ií]dica/i.test(donante.tipo);
    }
    var nif = obtenerFormato().normalizarNif(donante && donante.nif);
    return /^[ABCDEFGHJNPQRSUVW]/.test(nif);
  }

  /** Deducción estimada (céntimos) para un total donado en el ejercicio. */
  function calcularDeduccion(totalCentimos, recurrente) {
    var total = Math.max(0, Math.round(Number(totalCentimos) || 0));
    var primerTramo = Math.min(total, LIMITE_TRAMO_CENTIMOS);
    var resto = total - primerTramo;
    var pctResto = recurrente ? PORCENTAJE_RESTO_RECURRENTE : PORCENTAJE_RESTO;
    var deduccion = Math.round((primerTramo * PORCENTAJE_TRAMO_1 + resto * pctResto) / 100);
    return {
      total: total,
      primerTramo: primerTramo,
      resto: resto,
      porcentajeResto: pctResto,
      deduccion: deduccion
    };
  }

  /** ¿Había donado el donante en algún ejercicio anterior al indicado? */
  function esRecurrente(donaciones, donanteId, ejercicio) {
    return (donaciones || []).some(function (d) {
      var a = anioDe(d.fecha);
      return d.donanteId === donanteId && a !== null && a < Number(ejercicio);
    });
  }

  /** Una fila por donante con donaciones en el ejercicio. */
  function resumenPorDonante(donantes, donaciones, ejercicio) {
    var filas = [];
    (donantes || []).forEach(function (donante) {
      var delAnio = (donaciones || []).filter(function (d) {
        return d.donanteId === donante.id && anioDe(d.fecha) === Number(ejercicio);
      });
      if (delAnio.length === 0) { return; }
      var total = delAnio.reduce(function (s, d) { return s + d.importeCentimos; }, 0);
      var juridica = esPersonaJuridica(donante);
      var recurrente = esRecurrente(donaciones, donante.id, ejercicio);
      filas.push({
        donante: donante,
        juridica: juridica,
        recurrente: recurrente,
        numDonaciones: delAnio.length,
        total: total,
        calculo: juridica ? null : calcularDeduccion(total, recurrente)
      });
    });
    return filas;
  }

  /** Neutraliza fórmulas de hoja de cálculo y escapa el campo para CSV con ';'. */
  function campoCsv(valor) {
    var s = String(valor == null ? '' : valor);
    if (/^[=+\-@\t\r]/.test(s)) { s = "'" + s; }
    if (/[;"\r\n]/.test(s)) { s = '"' + s.replace(/"/g, '""') + '"'; }
    return s;
  }

  function importeCsv(centimos) {
    var c = Math.round(centimos);
    var dec = String(c % 100);
    if (dec.length < 2) { dec = '0' + dec; }
    return Math.floor(c / 100) + ',' + dec;
  }

  /** Código de provincia a partir del primer código postal de 5 cifras del domicilio. */
  function codigoProvincia(domicilio) {
    var m = /(?:^|\D)(\d{2})\d{3}(?!\d)/.exec(String(domicilio || ''));
    return m ? m[1] : '';
  }

  /**
   * Datos del CSV: filas (arrays) sin cabecera, clave A. Una fila por donante y ejercicio, salvo
   * las personas físicas que superan 250 €: como en el Modelo 182, se declaran en dos registros
   * (250 € al 80 % y el resto al 40 % o 45 % si es recurrente).
   */
  function filasModelo182(entidad, donantes, donaciones, ejercicio) {
    var resumen = resumenPorDonante(donantes, donaciones, ejercicio);
    var filas = [];
    resumen.forEach(function (r) {
      var d = r.donante;
      var tramos;
      if (r.juridica) {
        tramos = [[r.recurrente ? 50 : 40, r.total]];
      } else {
        tramos = [[PORCENTAJE_TRAMO_1, r.calculo.primerTramo]];
        if (r.calculo.resto > 0) { tramos.push([r.calculo.porcentajeResto, r.calculo.resto]); }
      }
      tramos.forEach(function (t) {
        filas.push([
          ejercicio,
          entidad && entidad.nif,
          d.nif,
          '',
          d.nombre,
          codigoProvincia(d.domicilio),
          'A',
          t[0],
          importeCsv(t[1]),
          '',
          '',
          '',
          '',
          r.juridica ? 'J' : 'F',
          '',
          '',
          '',
          '',
          r.recurrente ? 1 : 2
        ]);
      });
    });
    return filas;
  }
  function generarCsvModelo182(entidad, donantes, donaciones, ejercicio) {
    var lineas = [COLUMNAS_MODELO_182].concat(filasModelo182(entidad, donantes, donaciones, ejercicio));
    return lineas.map(function (fila) {
      return fila.map(campoCsv).join(';');
    }).join('\r\n') + '\r\n';
  }

  ONG.fiscalidad = {
    COLUMNAS_MODELO_182: COLUMNAS_MODELO_182,
    esPersonaJuridica: esPersonaJuridica,
    calcularDeduccion: calcularDeduccion,
    esRecurrente: esRecurrente,
    resumenPorDonante: resumenPorDonante,
    codigoProvincia: codigoProvincia,
    filasModelo182: filasModelo182,
    generarCsvModelo182: generarCsvModelo182
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ONG.fiscalidad;
  }
})(typeof window !== 'undefined' ? window : globalThis);
