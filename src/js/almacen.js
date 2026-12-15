/*
 * Persistencia en localStorage. Sin dependencias del DOM.
 * Claves: ong.entidad, ong.donantes, ong.donaciones, ong.version.
 * Los datos iniciales proceden de DATOS_INICIALES (data/datos-iniciales.js).
 */
(function (raiz) {
  'use strict';

  var ONG = raiz.ONG = raiz.ONG || {};

  var CLAVES = {
    entidad: 'ong.entidad',
    donantes: 'ong.donantes',
    donaciones: 'ong.donaciones',
    version: 'ong.version'
  };
  var VERSION = '1';
  var MSG_NO_DISPONIBLE = 'No se puede acceder al almacenamiento del navegador. Los datos no se han guardado.';
  var MSG_ESCRITURA = 'No se han podido guardar los datos en el navegador (almacenamiento lleno o bloqueado).';

  var contador = 0;

  function ErrorAlmacen(mensaje) {
    var e = new Error(mensaje);
    e.name = 'ErrorAlmacen';
    return e;
  }

  // Se resuelve en cada llamada para poder sustituir localStorage (pruebas, recarga).
  function obtenerStorage() {
    var s;
    try {
      s = raiz.localStorage;
    } catch (e) {
      s = null;
    }
    if (!s || typeof s.getItem !== 'function' || typeof s.setItem !== 'function') {
      throw ErrorAlmacen(MSG_NO_DISPONIBLE);
    }
    return s;
  }

  function leerCrudo(clave) {
    try {
      return obtenerStorage().getItem(clave);
    } catch (e) {
      if (e && e.name === 'ErrorAlmacen') { throw e; }
      throw ErrorAlmacen(MSG_NO_DISPONIBLE);
    }
  }

  function escribir(clave, valor) {
    var s = obtenerStorage();
    try {
      s.setItem(clave, JSON.stringify(valor));
    } catch (e) {
      throw ErrorAlmacen(MSG_ESCRITURA);
    }
  }

  function datosIniciales() {
    var d = raiz.DATOS_INICIALES;
    if (!d && typeof require === 'function') {
      try { d = require('../../data/datos-iniciales.js'); } catch (e) { d = null; }
    }
    if (!d) {
      throw ErrorAlmacen('No se encuentran los datos iniciales.');
    }
    return JSON.parse(JSON.stringify(d));
  }

  function esObjeto(x) {
    return x !== null && typeof x === 'object' && !Array.isArray(x);
  }

  function esEntidad(x) {
    return esObjeto(x) && typeof x.denominacion === 'string' && typeof x.nif === 'string' &&
      typeof x.domicilio === 'string' && typeof x.acogidaLey49 === 'boolean';
  }

  function esDonante(x) {
    return esObjeto(x) && typeof x.id === 'string' && typeof x.nombre === 'string' &&
      typeof x.nif === 'string' && typeof x.domicilio === 'string' &&
      typeof x.email === 'string' && typeof x.consentimientoRgpd === 'boolean';
  }

  function esDonacion(x) {
    return esObjeto(x) && typeof x.id === 'string' && typeof x.donanteId === 'string' &&
      typeof x.fecha === 'string' && typeof x.importeCentimos === 'number' &&
      isFinite(x.importeCentimos) && typeof x.formaPago === 'string';
  }

  function esListaDe(x, comprobar) {
    if (!Array.isArray(x)) { return false; }
    for (var i = 0; i < x.length; i++) {
      if (!comprobar(x[i])) { return false; }
    }
    return true;
  }

  // Devuelve { ausente: true } o { ausente: false, valor, valido }.
  function leerClave(clave, comprobar) {
    var crudo = leerCrudo(clave);
    if (crudo === null || crudo === undefined) {
      return { ausente: true };
    }
    var valor;
    try {
      valor = JSON.parse(crudo);
    } catch (e) {
      return { ausente: false, valido: false };
    }
    return { ausente: false, valor: valor, valido: comprobar(valor) };
  }

  function sembrar() {
    var d = datosIniciales();
    escribir(CLAVES.entidad, d.entidad);
    escribir(CLAVES.donantes, d.donantes);
    escribir(CLAVES.donaciones, d.donaciones);
    escribir(CLAVES.version, VERSION);
  }

  function inicializar() {
    var e = leerClave(CLAVES.entidad, esEntidad);
    var dn = leerClave(CLAVES.donantes, function (x) { return esListaDe(x, esDonante); });
    var dc = leerClave(CLAVES.donaciones, function (x) { return esListaDe(x, esDonacion); });

    if (e.ausente && dn.ausente && dc.ausente) {
      sembrar();
      return { restaurado: false };
    }
    if ((!e.ausente && e.valido) && (!dn.ausente && dn.valido) && (!dc.ausente && dc.valido)) {
      return { restaurado: false };
    }
    sembrar();
    return { restaurado: true };
  }

  /** Sobrescribe localStorage con los datos de demostración (entidad, donantes y donaciones). */
  function restaurarDatosDemo() {
    sembrar();
  }

  function leerLista(clave) {
    var crudo = leerCrudo(clave);
    if (crudo === null || crudo === undefined) { return []; }
    try {
      var v = JSON.parse(crudo);
      return Array.isArray(v) ? v : [];
    } catch (e) {
      return [];
    }
  }

  function copiar(x) {
    return JSON.parse(JSON.stringify(x));
  }

  function nuevoId(prefijo, existentes) {
    var id;
    do {
      if (raiz.crypto && typeof raiz.crypto.randomUUID === 'function') {
        id = prefijo + '-' + raiz.crypto.randomUUID();
      } else {
        contador += 1;
        id = prefijo + '-' + Date.now().toString(36) + '-' + contador.toString(36);
      }
      var repetido = false;
      for (var i = 0; i < existentes.length; i++) {
        if (existentes[i].id === id) { repetido = true; break; }
      }
    } while (repetido);
    return id;
  }

  function leerEntidad() {
    var crudo = leerCrudo(CLAVES.entidad);
    if (crudo === null || crudo === undefined) { return null; }
    try {
      var v = JSON.parse(crudo);
      return esObjeto(v) ? v : null;
    } catch (e) {
      return null;
    }
  }

  function guardarEntidad(entidad) {
    escribir(CLAVES.entidad, entidad);
    return copiar(entidad);
  }

  function listarDonantes() {
    return leerLista(CLAVES.donantes);
  }

  function crearDonante(datos) {
    var lista = listarDonantes();
    var donante = copiar(datos);
    donante.id = nuevoId('donante', lista);
    lista.push(donante);
    escribir(CLAVES.donantes, lista);
    return copiar(donante);
  }

  function listarDonaciones() {
    return leerLista(CLAVES.donaciones);
  }

  function crearDonacion(datos) {
    var lista = listarDonaciones();
    var donacion = copiar(datos);
    donacion.id = nuevoId('donacion', lista);
    lista.push(donacion);
    escribir(CLAVES.donaciones, lista);
    return copiar(donacion);
  }

  function buscarPorId(lista, id) {
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].id === id) { return lista[i]; }
    }
    return null;
  }

  function obtenerDonacion(id) {
    return buscarPorId(listarDonaciones(), id);
  }

  function obtenerDonante(id) {
    return buscarPorId(listarDonantes(), id);
  }

  ONG.almacen = {
    CLAVES: CLAVES,
    inicializar: inicializar,
    restaurarDatosDemo: restaurarDatosDemo,
    leerEntidad: leerEntidad,
    guardarEntidad: guardarEntidad,
    listarDonantes: listarDonantes,
    crearDonante: crearDonante,
    listarDonaciones: listarDonaciones,
    crearDonacion: crearDonacion,
    obtenerDonacion: obtenerDonacion,
    obtenerDonante: obtenerDonante
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ONG.almacen;
  }
})(typeof window !== 'undefined' ? window : globalThis);
