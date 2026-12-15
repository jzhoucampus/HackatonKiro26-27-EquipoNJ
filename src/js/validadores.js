/*
 * Validadores de Entidad, Donante y Donación. Sin dependencias del DOM.
 * Cada validación devuelve { valido: boolean, errores: { campo: mensaje } }.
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
    throw new Error('ONG.formato no está cargado: incluya formato.js antes de validadores.js');
  }

  var FORMAS_DE_PAGO = ['Transferencia', 'Tarjeta', 'Bizum', 'Domiciliación'];

  var RE_DNI = /^\d{8}[A-Z]$/;
  var RE_NIE = /^[XYZ]\d{7}[A-Z]$/;
  var RE_CIF = /^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/;
  var RE_EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

  function vacio(valor) {
    return typeof valor !== 'string' || valor.trim() === '';
  }

  function resultado(errores) {
    return { valido: Object.keys(errores).length === 0, errores: errores };
  }

  function esNifValido(texto) {
    if (typeof texto !== 'string') {
      return false;
    }
    var n = obtenerFormato().normalizarNif(texto);
    return RE_DNI.test(n) || RE_NIE.test(n) || RE_CIF.test(n);
  }

  function esEmailValido(texto) {
    if (texto == null || (typeof texto === 'string' && texto.trim() === '')) {
      return true; // el email es opcional
    }
    return typeof texto === 'string' && RE_EMAIL.test(texto.trim());
  }

  function validarNifCampo(valor, errores) {
    if (vacio(valor)) {
      errores.nif = 'El NIF es obligatorio.';
    } else if (!esNifValido(valor)) {
      errores.nif = 'El NIF no tiene un formato válido (DNI, NIE o CIF).';
    }
  }

  function validarEntidad(entidad) {
    var e = entidad || {};
    var errores = {};
    if (vacio(e.denominacion)) {
      errores.denominacion = 'La denominación es obligatoria.';
    }
    validarNifCampo(e.nif, errores);
    if (vacio(e.domicilio)) {
      errores.domicilio = 'El domicilio es obligatorio.';
    }
    if (e.acogidaLey49 !== true) {
      errores.acogidaLey49 = 'Debe confirmar que la entidad está acogida a la Ley 49/2002.';
    }
    return resultado(errores);
  }

  function validarDonante(donante, donantesExistentes) {
    var d = donante || {};
    var errores = {};
    if (vacio(d.nombre)) {
      errores.nombre = 'El nombre es obligatorio.';
    }
    validarNifCampo(d.nif, errores);
    if (!errores.nif) {
      var nif = obtenerFormato().normalizarNif(d.nif);
      var lista = Array.isArray(donantesExistentes) ? donantesExistentes : [];
      for (var i = 0; i < lista.length; i++) {
        if (lista[i] && obtenerFormato().normalizarNif(lista[i].nif) === nif) {
          errores.nif = 'Ya existe un donante con este NIF.';
          break;
        }
      }
    }
    if (vacio(d.domicilio)) {
      errores.domicilio = 'El domicilio es obligatorio.';
    }
    if (!esEmailValido(d.email)) {
      errores.email = 'El correo electrónico no tiene un formato válido.';
    }
    if (d.consentimientoRgpd !== true) {
      errores.consentimientoRgpd = 'Debe registrar el consentimiento del donante (RGPD).';
    }
    return resultado(errores);
  }

  /** true si es una fecha 'AAAA-MM-DD' que existe en el calendario. */
  function esFechaIsoReal(texto) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof texto === 'string' ? texto : '');
    if (!m) {
      return false;
    }
    var a = parseInt(m[1], 10);
    var mes = parseInt(m[2], 10);
    var dia = parseInt(m[3], 10);
    var f = new Date(Date.UTC(2000, mes - 1, dia));
    f.setUTCFullYear(a);
    return f.getUTCFullYear() === a && f.getUTCMonth() === mes - 1 && f.getUTCDate() === dia;
  }

  function validarDonacion(datos, donantes, hoyISO) {
    var d = datos || {};
    var errores = {};
    var lista = Array.isArray(donantes) ? donantes : [];

    var existe = false;
    if (!vacio(d.donanteId)) {
      for (var i = 0; i < lista.length; i++) {
        if (lista[i] && lista[i].id === d.donanteId) {
          existe = true;
          break;
        }
      }
    }
    if (!existe) {
      errores.donanteId = 'Seleccione un donante de la lista.';
    }

    if (vacio(d.fecha)) {
      errores.fecha = 'La fecha es obligatoria.';
    } else if (!esFechaIsoReal(d.fecha.trim())) {
      errores.fecha = 'La fecha no es válida.';
    } else if (d.fecha.trim() > hoyISO) {
      errores.fecha = 'La fecha no puede ser futura.';
    }

    if (obtenerFormato().eurosACentimos(d.importe) === null) {
      errores.importe = 'Introduzca un importe mayor que cero con un máximo de dos decimales.';
    }

    if (FORMAS_DE_PAGO.indexOf(d.formaPago) === -1) {
      errores.formaPago = 'Seleccione una forma de pago.';
    }

    return resultado(errores);
  }

  ONG.validadores = {
    esNifValido: esNifValido,
    esEmailValido: esEmailValido,
    validarEntidad: validarEntidad,
    validarDonante: validarDonante,
    validarDonacion: validarDonacion,
    FORMAS_DE_PAGO: FORMAS_DE_PAGO
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ONG.validadores;
  }
})(typeof window !== 'undefined' ? window : globalThis);
