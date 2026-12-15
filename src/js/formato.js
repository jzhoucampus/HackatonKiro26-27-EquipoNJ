/*
 * Utilidades de formato (importes, fechas, NIF). Sin dependencias del DOM.
 */
(function (raiz) {
  'use strict';

  var ONG = raiz.ONG = raiz.ONG || {};

  /**
   * '12,50' | '12.5' | '1.234,50' -> 1250 (céntimos enteros), o null si es inválido
   * (vacío, no numérico, cero, negativo o más de dos decimales).
   */
  function eurosACentimos(texto) {
    if (typeof texto === 'number') {
      texto = String(texto);
    }
    if (typeof texto !== 'string') {
      return null;
    }
    var t = texto.replace(/[\s€]/g, '');
    if (t === '') {
      return null;
    }
    if (t.indexOf(',') !== -1) {
      // Con coma decimal, los puntos son separadores de miles.
      if (/^\d{1,3}(\.\d{3})+,\d+$/.test(t)) {
        t = t.replace(/\./g, '');
      }
      t = t.replace(',', '.');
    }
    var m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(t);
    if (!m) {
      return null;
    }
    var decimales = (m[2] || '') + '00';
    var centimos = parseInt(m[1], 10) * 100 + parseInt(decimales.slice(0, 2), 10);
    if (!isFinite(centimos) || centimos <= 0 || centimos > Number.MAX_SAFE_INTEGER) {
      return null;
    }
    return centimos;
  }

  /** 1250 -> '12,50 €' (separador de miles con punto). */
  function centimosAEuros(n) {
    var c = Math.round(Number(n));
    var negativo = c < 0;
    c = Math.abs(c);
    var enteros = String(Math.floor(c / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    var dec = String(c % 100);
    if (dec.length < 2) {
      dec = '0' + dec;
    }
    return (negativo ? '-' : '') + enteros + ',' + dec + ' €';
  }

  /** '2026-12-15' -> '15/12/2026'. Devuelve '' si no tiene formato ISO. */
  function isoAFechaEs(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso == null ? '' : iso).trim());
    return m ? m[3] + '/' + m[2] + '/' + m[1] : '';
  }

  /** '15/12/2026' -> '2026-12-15'. Devuelve '' si no tiene formato dd/mm/aaaa. */
  function fechaEsAIso(texto) {
    var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(texto == null ? '' : texto).trim());
    return m ? m[3] + '-' + m[2] + '-' + m[1] : '';
  }

  /** trim + mayúsculas + sin espacios ni guiones. */
  function normalizarNif(texto) {
    return String(texto == null ? '' : texto).trim().toUpperCase().replace(/[\s-]/g, '');
  }

  ONG.formato = {
    eurosACentimos: eurosACentimos,
    centimosAEuros: centimosAEuros,
    isoAFechaEs: isoAFechaEs,
    fechaEsAIso: fechaEsAIso,
    normalizarNif: normalizarNif
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ONG.formato;
  }
})(typeof window !== 'undefined' ? window : globalThis);
