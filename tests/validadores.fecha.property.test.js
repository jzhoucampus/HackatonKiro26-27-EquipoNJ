'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fc = require('fast-check');
const validadores = require('../src/js/validadores.js');

const DONANTES = [{ id: 'd1', nombre: 'Ana', nif: '12345678Z', domicilio: 'C/ Uno 1', email: '', consentimientoRgpd: true }];

function donacionConFecha(fecha) {
  return { donanteId: 'd1', fecha, importe: '10,50', formaPago: 'Tarjeta' };
}

const DIA_MS = 24 * 60 * 60 * 1000;
const MIN_DIA = 0; // 1970-01-01
const MAX_DIA = Math.floor(Date.UTC(2100, 11, 31) / DIA_MS);

const iso = (dia) => new Date(dia * DIA_MS).toISOString().slice(0, 10);
const dos = (n) => String(n).padStart(2, '0');

const diaReal = fc.integer({ min: MIN_DIA, max: MAX_DIA });

// Par (fecha, hoy) con fecha real <= hoy real.
const parNoFuturo = fc
  .tuple(diaReal, diaReal)
  .map(([a, b]) => ({ fecha: iso(Math.min(a, b)), hoy: iso(Math.max(a, b)) }));

// Par (fecha, hoy) con fecha real > hoy real.
const parFuturo = fc
  .tuple(diaReal, diaReal)
  .filter(([a, b]) => a !== b)
  .map(([a, b]) => ({ fecha: iso(Math.max(a, b)), hoy: iso(Math.min(a, b)) }));

// Fechas con formato AAAA-MM-DD que no existen en el calendario.
const fechaInexistente = fc.oneof(
  fc.tuple(fc.integer({ min: 1970, max: 2100 }), fc.integer({ min: 1, max: 12 }), fc.integer({ min: 29, max: 31 }))
    .filter(([a, m, d]) => {
      const f = new Date(Date.UTC(2000, m - 1, d));
      f.setUTCFullYear(a);
      return f.getUTCMonth() !== m - 1;
    })
    .map(([a, m, d]) => `${a}-${dos(m)}-${dos(d)}`),
  fc.tuple(fc.integer({ min: 1970, max: 2100 }), fc.integer({ min: 13, max: 99 }), fc.integer({ min: 1, max: 31 }))
    .map(([a, m, d]) => `${a}-${dos(m)}-${dos(d)}`),
  fc.tuple(fc.integer({ min: 1970, max: 2100 }), fc.integer({ min: 1, max: 12 }))
    .map(([a, m]) => `${a}-${dos(m)}-00`),
  fc.tuple(fc.integer({ min: 1970, max: 2100 }), fc.integer({ min: 1, max: 31 }))
    .map(([a, d]) => `${a}-00-${dos(d)}`)
);

const fechaVacia = fc.constantFrom('', ' ', '   ', '\t', null, undefined);

// Feature: gestion-donaciones-certificados, Property 6: Validación de la fecha de la Donación
// **Validates: Requirements 4.6**
test('Feature: gestion-donaciones-certificados, Property 6: Validación de la fecha de la Donación', () => {
  fc.assert(
    fc.property(parNoFuturo, ({ fecha, hoy }) => {
      const v = validadores.validarDonacion(donacionConFecha(fecha), DONANTES, hoy);
      assert.strictEqual(v.errores.fecha, undefined);
      assert.strictEqual(v.valido, true);
    }),
    { numRuns: 100 }
  );

  fc.assert(
    fc.property(parFuturo, ({ fecha, hoy }) => {
      const v = validadores.validarDonacion(donacionConFecha(fecha), DONANTES, hoy);
      assert.strictEqual(v.valido, false);
      assert.ok(typeof v.errores.fecha === 'string' && v.errores.fecha.length > 0);
    }),
    { numRuns: 100 }
  );

  fc.assert(
    fc.property(fechaInexistente, diaReal, (fecha, dia) => {
      const v = validadores.validarDonacion(donacionConFecha(fecha), DONANTES, iso(dia));
      assert.strictEqual(v.valido, false);
      assert.ok(typeof v.errores.fecha === 'string' && v.errores.fecha.length > 0);
    }),
    { numRuns: 100 }
  );

  fc.assert(
    fc.property(fechaVacia, diaReal, (fecha, dia) => {
      const v = validadores.validarDonacion(donacionConFecha(fecha), DONANTES, iso(dia));
      assert.strictEqual(v.valido, false);
      assert.ok(typeof v.errores.fecha === 'string' && v.errores.fecha.length > 0);
    }),
    { numRuns: 100 }
  );
});
