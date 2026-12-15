/*
 * Lógica del certificado de donación (artículo 24 de la Ley 49/2002). Sin dependencias del DOM.
 */
(function (raiz) {
  'use strict';
  var ONG = raiz.ONG = raiz.ONG || {};

  function obtenerFormato() {
    if (ONG.formato) {
      return ONG.formato;
    }
    if (typeof require === 'function') {
      return require('./formato.js');
    }
    throw new Error('ONG.formato no está cargado: incluya formato.js antes de certificado.js');
  }

  var TEXTOS = {
    baseLegal: 'Certificado de donación emitido conforme al artículo 24 de la Ley 49/2002, de 23 de diciembre, de régimen fiscal de las entidades sin fines lucrativos y de los incentivos fiscales al mecenazgo.',
    entidadBeneficiaria: 'La entidad donataria se encuentra incluida entre las entidades reguladas en el artículo 16 de la Ley 49/2002, de 23 de diciembre.',
    destino: 'La entidad donataria destinará el objeto donado al cumplimiento de los fines de interés general que le son propios.',
    irrevocabilidad: 'La donación tiene carácter irrevocable, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones.',
    irrevocabilidadAnual: 'Las donaciones certificadas tienen carácter irrevocable, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones.',
    destinoAnual: 'La entidad donataria destinará los objetos donados al cumplimiento de los fines de interés general que le son propios.'
  };

  // Ejercicios para los que se puede emitir el certificado anual.
  var ANIOS_CERTIFICADO = [2025, 2026];
  function vacio(v) {
    return typeof v !== 'string' || v.trim() === '';
  }

  function puedeEmitirse(entidad) {
    var e = entidad || {};
    if (vacio(e.denominacion) || vacio(e.nif) || vacio(e.domicilio)) {
      return { ok: false, motivo: 'La ficha de la entidad está incompleta. Complete la denominación, el NIF y el domicilio para emitir certificados.' };
    }
    if (e.acogidaLey49 !== true) {
      return { ok: false, motivo: 'La entidad debe estar acogida a la Ley 49/2002 para emitir certificados.' };
    }
    return { ok: true, motivo: '' };
  }

  function construir(entidad, donante, donacion, hoyISO) {
    var f = obtenerFormato();
    return {
      titulo: 'Certificado de donación',
      baseLegal: TEXTOS.baseLegal,
      entidad: {
        denominacion: entidad.denominacion,
        nif: entidad.nif,
        domicilio: entidad.domicilio
      },
      entidadBeneficiaria: TEXTOS.entidadBeneficiaria,
      donante: {
        nombre: donante.nombre,
        nif: donante.nif,
        domicilio: donante.domicilio
      },
      donacion: {
        fecha: f.isoAFechaEs(donacion.fecha),
        importe: f.centimosAEuros(donacion.importeCentimos),
        formaPago: donacion.formaPago,
        concepto: donacion.concepto || ''
      },
      destino: TEXTOS.destino,
      irrevocabilidad: TEXTOS.irrevocabilidad,
      fechaEmision: f.isoAFechaEs(hoyISO)
    };
  }

  function anioDe(fechaIso) {
    var m = /^(\d{4})-\d{2}-\d{2}$/.exec(String(fechaIso == null ? '' : fechaIso));
    return m ? parseInt(m[1], 10) : null;
  }

  function esAnioValido(anio) {
    return ANIOS_CERTIFICADO.indexOf(Number(anio)) !== -1;
  }

  /** Donaciones de un donante en un ejercicio, ordenadas por fecha. */
  function donacionesDelAnio(donaciones, donanteId, anio) {
    var lista = Array.isArray(donaciones) ? donaciones : [];
    return lista.filter(function (d) {
      return d && d.donanteId === donanteId && anioDe(d.fecha) === Number(anio);
    }).sort(function (a, b) {
      return a.fecha < b.fecha ? -1 : (a.fecha > b.fecha ? 1 : (a.id < b.id ? -1 : 1));
    });
  }

  /** Certificado anual: agrupa todas las donaciones de un donante en un ejercicio. */
  function construirAnual(entidad, donante, donacionesAnio, anio, hoyISO) {
    var f = obtenerFormato();
    var total = 0;
    var filas = donacionesAnio.map(function (d) {
      total += d.importeCentimos;
      return {
        fecha: f.isoAFechaEs(d.fecha),
        importe: f.centimosAEuros(d.importeCentimos),
        formaPago: d.formaPago,
        concepto: d.concepto || ''
      };
    });
    return {
      titulo: 'Certificado anual de donaciones ' + anio,
      anio: Number(anio),
      baseLegal: TEXTOS.baseLegal,
      entidad: {
        denominacion: entidad.denominacion,
        nif: entidad.nif,
        domicilio: entidad.domicilio
      },
      entidadBeneficiaria: TEXTOS.entidadBeneficiaria,
      donante: {
        nombre: donante.nombre,
        nif: donante.nif,
        domicilio: donante.domicilio
      },
      donaciones: filas,
      total: f.centimosAEuros(total),
      destino: TEXTOS.destinoAnual,
      irrevocabilidad: TEXTOS.irrevocabilidadAnual,
      fechaEmision: f.isoAFechaEs(hoyISO)
    };
  }
  /**
   * Código de verificación (CSV) ficticio y determinista, derivado de una clave (ID de la donación
   * o donante + ejercicio). Formato PSA-XXXX-XXXX-XXXX-XXXX. No es un valor criptográfico.
   */
  function codigoVerificacion(clave) {
    var s = String(clave == null ? '' : clave);
    var h1 = 0x811c9dc5;
    var h2 = 0x9747b28c;
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (c + i), 0x5bd1e995) >>> 0;
      h2 = (h2 ^ (h2 >>> 13)) >>> 0;
    }
    var hex = ('00000000' + h1.toString(16)).slice(-8) + ('00000000' + h2.toString(16)).slice(-8);
    hex = hex.toUpperCase();
    return 'PSA-' + hex.slice(0, 4) + '-' + hex.slice(4, 8) + '-' + hex.slice(8, 12) + '-' + hex.slice(12, 16);
  }
  ONG.certificado = {
    TEXTOS: TEXTOS,
    codigoVerificacion: codigoVerificacion,
    ANIOS_CERTIFICADO: ANIOS_CERTIFICADO,
    puedeEmitirse: puedeEmitirse,
    construir: construir,
    esAnioValido: esAnioValido,
    donacionesDelAnio: donacionesDelAnio,
    construirAnual: construirAnual
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ONG.certificado;
  }
})(typeof window !== 'undefined' ? window : globalThis);
