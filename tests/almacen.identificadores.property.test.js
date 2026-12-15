'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fc = require('fast-check');
const almacen = require('../src/js/almacen.js');

// localStorage simulado en memoria.
function crearStorageMemoria() {
  const datos = new Map();
  return {
    getItem: (k) => (datos.has(k) ? datos.get(k) : null),
    setItem: (k, v) => { datos.set(k, String(v)); },
    removeItem: (k) => { datos.delete(k); },
    clear: () => { datos.clear(); }
  };
}

// Operaciones: alta de donante o alta de donación asociada a un donante (índice relativo).
const operacion = fc.oneof(
  fc.record({ tipo: fc.constant('donante'), nombre: fc.string({ maxLength: 10 }) }),
  fc.record({
    tipo: fc.constant('donacion'),
    sel: fc.nat(),
    importeCentimos: fc.integer({ min: 1, max: 1000000 })
  })
);

// Feature: gestion-donaciones-certificados, Property 11: Identificadores únicos y asociación
// **Validates: Requirements 2.4, 4.4**
test('Feature: gestion-donaciones-certificados, Property 11: Identificadores únicos y asociación', () => {
  const original = globalThis.localStorage;
  try {
    fc.assert(
      fc.property(fc.array(operacion, { maxLength: 40 }), (ops) => {
        globalThis.localStorage = crearStorageMemoria();
        almacen.inicializar();

        for (const op of ops) {
          if (op.tipo === 'donante') {
            almacen.crearDonante({
              nombre: op.nombre, nif: '12345678Z', domicilio: 'Calle 1',
              email: '', consentimientoRgpd: true
            });
          } else {
            const donantes = almacen.listarDonantes();
            if (donantes.length === 0) { continue; }
            const elegido = donantes[op.sel % donantes.length];
            const creada = almacen.crearDonacion({
              donanteId: elegido.id, fecha: '2024-01-15',
              importeCentimos: op.importeCentimos, formaPago: 'transferencia'
            });
            assert.strictEqual(creada.donanteId, elegido.id);
            assert.strictEqual(almacen.obtenerDonacion(creada.id).donanteId, elegido.id);
          }
        }

        const idsDonantes = almacen.listarDonantes().map((d) => d.id);
        const idsDonaciones = almacen.listarDonaciones().map((d) => d.id);
        assert.strictEqual(new Set(idsDonantes).size, idsDonantes.length);
        assert.strictEqual(new Set(idsDonaciones).size, idsDonaciones.length);
      }),
      { numRuns: 100 }
    );
  } finally {
    if (original === undefined) { delete globalThis.localStorage; } else { globalThis.localStorage = original; }
  }
});
