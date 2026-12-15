'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fc = require('fast-check');
const almacen = require('../src/js/almacen.js');
const DATOS_INICIALES = require('../data/datos-iniciales.js');

const { CLAVES } = almacen;

// localStorage simulado en memoria.
function crearStorageMemoria() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
    clear: () => { m.clear(); }
  };
}

function instalarStorage(storage) {
  Object.defineProperty(globalThis, 'localStorage', {
    value: storage, configurable: true, writable: true
  });
}

const noJson = fc.string().filter((s) => {
  try { JSON.parse(s); return false; } catch (e) { return true; }
});

// JSON válido pero con estructura distinta de la esperada (nunca válida para ninguna clave).
const estructuraInvalida = fc.oneof(
  fc.constantFrom('null', '42', 'true', '"texto"', '{}', '{"a":1}', '[1]', '[null]', '["x"]', '[{}]', '[[]]'),
  fc.jsonValue().filter((v) => {
    if (Array.isArray(v)) { return v.length > 0 && v.every((x) => typeof x !== 'object' || x === null); }
    return true;
  }).map((v) => JSON.stringify(v)).filter((s) => s !== '{}' || true)
).filter((s) => {
  // Excluir listas vacías (válidas para donantes/donaciones).
  return s !== '[]';
});

const corrupto = fc.oneof(noJson, estructuraInvalida);

// Cada clave: corrupta, válida (datos iniciales) o ausente.
const estadoClave = fc.oneof(
  corrupto.map((v) => ({ tipo: 'corrupto', v })),
  fc.constant({ tipo: 'valido' }),
  fc.constant({ tipo: 'ausente' })
);

const escenario = fc.record({
  entidad: estadoClave,
  donantes: estadoClave,
  donaciones: estadoClave
}).filter((e) => [e.entidad, e.donantes, e.donaciones].some((x) => x.tipo === 'corrupto'));

function valorValido(nombre) {
  return JSON.stringify(DATOS_INICIALES[nombre]);
}

test('Feature: gestion-donaciones-certificados, Property 13: Recuperación ante datos corruptos', () => {
  // **Validates: Requirements 7.8**
  fc.assert(
    fc.property(escenario, (esc) => {
      const storage = crearStorageMemoria();
      instalarStorage(storage);
      for (const nombre of ['entidad', 'donantes', 'donaciones']) {
        const e = esc[nombre];
        if (e.tipo === 'corrupto') { storage.setItem(CLAVES[nombre], e.v); }
        else if (e.tipo === 'valido') { storage.setItem(CLAVES[nombre], valorValido(nombre)); }
      }

      const resultado = almacen.inicializar();

      assert.strictEqual(resultado.restaurado, true);
      for (const nombre of ['entidad', 'donantes', 'donaciones']) {
        assert.deepStrictEqual(JSON.parse(storage.getItem(CLAVES[nombre])), DATOS_INICIALES[nombre]);
      }
    }),
    { numRuns: 200 }
  );
});
