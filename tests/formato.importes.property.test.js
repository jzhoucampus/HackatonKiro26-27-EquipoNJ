'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fc = require('fast-check');
const formato = require('../src/js/formato.js');

// Feature: gestion-donaciones-certificados, Property 8: Formato de importes en euros
// **Validates: Requirements 4.12, 8.4**
test('Feature: gestion-donaciones-certificados, Property 8: Formato de importes en euros', () => {
  fc.assert(
    fc.property(fc.integer({ min: 1, max: 100000000000 }), (centimos) => {
      const texto = formato.centimosAEuros(centimos);

      // Coma decimal, exactamente dos decimales, miles con punto y símbolo €.
      assert.match(texto, /^\d{1,3}(\.\d{3})*,\d{2} €$/);

      // Ida y vuelta: la parte numérica (con puntos de miles) devuelve el valor original.
      const parteNumerica = texto.replace(' €', '');
      assert.strictEqual(formato.eurosACentimos(parteNumerica), centimos);
      assert.strictEqual(formato.eurosACentimos(texto), centimos);
    }),
    { numRuns: 200 }
  );
});
