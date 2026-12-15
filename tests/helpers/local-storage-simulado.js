'use strict';

// Helper compartido: localStorage simulado en memoria (API Storage mínima).
// Uso: const { crearLocalStorageSimulado, cargarAlmacen } = require('./helpers/local-storage-simulado.js');

function crearLocalStorageSimulado() {
  const datos = new Map();
  return {
    getItem: (k) => (datos.has(String(k)) ? datos.get(String(k)) : null),
    setItem: (k, v) => { datos.set(String(k), String(v)); },
    removeItem: (k) => { datos.delete(String(k)); },
    clear: () => { datos.clear(); },
    key: (i) => Array.from(datos.keys())[i] ?? null,
    get length() { return datos.size; }
  };
}

// Instala `storage` como globalThis.localStorage y devuelve una instancia nueva
// de src/js/almacen.js (simula una recarga de página sobre el mismo storage).
function cargarAlmacen(storage) {
  globalThis.localStorage = storage;
  const ruta = require.resolve('../../src/js/almacen.js');
  delete require.cache[ruta];
  return require(ruta);
}

module.exports = { crearLocalStorageSimulado, cargarAlmacen };
