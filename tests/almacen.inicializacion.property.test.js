'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fc = require('fast-check');

// localStorage simulado en memoria (se resuelve en cada llamada en almacen.js).
function crearStorageSimulado() {
  const mapa = new Map();
  return {
    getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
    setItem: (k, v) => { mapa.set(k, String(v)); },
    removeItem: (k) => { mapa.delete(k); },
    clear: () => mapa.clear(),
    snapshot: () => Object.fromEntries(mapa)
  };
}

const almacen = require('../src/js/almacen.js');
const DATOS_INICIALES = require('../data/datos-iniciales.js');
const { CLAVES } = almacen;

const texto = fc.string({ maxLength: 20 });
const entidadArb = fc.record({
  denominacion: texto, nif: texto, domicilio: texto, acogidaLey49: fc.boolean()
});
const donanteArb = fc.record({
  id: texto, nombre: texto, nif: texto, domicilio: texto, email: texto, consentimientoRgpd: fc.boolean()
});
const donacionArb = fc.record({
  id: texto, donanteId: texto, fecha: texto,
  importeCentimos: fc.integer({ min: 0, max: 100000000 }), formaPago: texto
});
const estadoValido = fc.record({
  entidad: entidadArb,
  donantes: fc.array(donanteArb, { maxLength: 6 }),
  donaciones: fc.array(donacionArb, { maxLength: 6 })
});

function conStorage(fn) {
  const previo = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const s = crearStorageSimulado();
  Object.defineProperty(globalThis, 'localStorage', { value: s, configurable: true, writable: true });
  try {
    return fn(s);
  } finally {
    if (previo) { Object.defineProperty(globalThis, 'localStorage', previo); }
    else { delete globalThis.localStorage; }
  }
}

// Feature: gestion-donaciones-certificados, Property 12: Inicialización idempotente que respeta los datos
// **Validates: Requirements 7.1, 7.2, 7.3**
test('Feature: gestion-donaciones-certificados, Property 12: Inicialización idempotente que respeta los datos - estado válido no se modifica', () => {
  fc.assert(
    fc.property(estadoValido, (estado) => {
      conStorage((s) => {
        s.setItem(CLAVES.entidad, JSON.stringify(estado.entidad));
        s.setItem(CLAVES.donantes, JSON.stringify(estado.donantes));
        s.setItem(CLAVES.donaciones, JSON.stringify(estado.donaciones));
        const antes = s.snapshot();
        const r1 = almacen.inicializar();
        assert.deepStrictEqual(s.snapshot(), antes);
        assert.strictEqual(r1.restaurado, false);
        const r2 = almacen.inicializar();
        assert.deepStrictEqual(s.snapshot(), antes);
        assert.strictEqual(r2.restaurado, false);
      });
    }),
    { numRuns: 100 }
  );
});

test('Feature: gestion-donaciones-certificados, Property 12: Inicialización idempotente que respeta los datos - almacén vacío queda con Datos_Iniciales e idempotente', () => {
  fc.assert(
    fc.property(fc.integer({ min: 1, max: 4 }), (repeticiones) => {
      conStorage((s) => {
        almacen.inicializar();
        const tras1 = s.snapshot();
        assert.deepStrictEqual(JSON.parse(tras1[CLAVES.entidad]), DATOS_INICIALES.entidad);
        assert.deepStrictEqual(JSON.parse(tras1[CLAVES.donantes]), DATOS_INICIALES.donantes);
        assert.deepStrictEqual(JSON.parse(tras1[CLAVES.donaciones]), DATOS_INICIALES.donaciones);
        for (let i = 0; i < repeticiones; i++) {
          const r = almacen.inicializar();
          assert.strictEqual(r.restaurado, false);
          assert.deepStrictEqual(s.snapshot(), tras1);
        }
      });
    }),
    { numRuns: 100 }
  );
});
