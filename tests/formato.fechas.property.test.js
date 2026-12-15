'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fc = require('fast-check');
const formato = require('../src/js/formato.js');

// Feature: gestion-donaciones-certificados, Property 9: Formato de fechas día/mes/año
// **Validates: Requirements 8.3**
test('Feature: gestion-donaciones-certificados, Property 9: Formato de fechas día/mes/año', () => {
  // Fechas válidas entre 0001-01-01 y 9999-12-31 (UTC).
  const fechaIso = fc
    .date({ min: new Date('0001-01-01T00:00:00.000Z'), max: new Date('9999-12-31T00:00:00.000Z'), noInvalidDate: true })
    .map((d) => d.toISOString().slice(0, 10));

  fc.assert(
    fc.property(fechaIso, (iso) => {
      const texto = formato.isoAFechaEs(iso);

      // Formato dd/mm/aaaa.
      assert.match(texto, /^\d{2}\/\d{2}\/\d{4}$/);
      const [dd, mm, aaaa] = texto.split('/');
      assert.strictEqual(`${aaaa}-${mm}-${dd}`, iso);

      // Ida y vuelta.
      assert.strictEqual(formato.fechaEsAIso(texto), iso);
    }),
    { numRuns: 200 }
  );
});
