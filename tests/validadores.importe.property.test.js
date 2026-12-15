'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fc = require('fast-check');
const formato = require('../src/js/formato.js');
const validadores = require('../src/js/validadores.js');

const HOY = '2026-06-15';
const DONANTES = [{ id: 'd1', nombre: 'Ana', nif: '12345678Z', domicilio: 'C/ Uno 1', email: '', consentimientoRgpd: true }];

function donacionConImporte(importe) {
  return { donanteId: 'd1', fecha: '2026-01-10', importe, formaPago: 'Tarjeta' };
}

const digitos = (min, max) =>
  fc.array(fc.constantFrom(...'0123456789'.split('')), { minLength: min, maxLength: max }).map((a) => a.join(''));
const separador = fc.constantFrom(',', '.');

// Importes válidos: entero positivo de céntimos mostrado con 0, 1 o 2 decimales.
const importeValido = fc
  .tuple(fc.integer({ min: 0, max: 1000000 }), fc.integer({ min: 0, max: 99 }), separador, fc.constantFrom(0, 1, 2))
  .filter(([e, d, , n]) => (n === 0 ? e > 0 : n === 1 ? e * 100 + d * 10 > 0 : e * 100 + d > 0))
  .map(([enteros, dec, sep, n]) => {
    const dd = String(dec).padStart(2, '0');
    if (n === 0) {
      return { texto: String(enteros), centimos: enteros * 100 };
    }
    if (n === 1) {
      return { texto: `${enteros}${sep}${dd[0]}`, centimos: enteros * 100 + Number(dd[0]) * 10 };
    }
    return { texto: `${enteros}${sep}${dd}`, centimos: enteros * 100 + dec };
  });

// Importes inválidos: vacío, no numérico, cero, negativo o más de dos decimales.
const importeInvalido = fc.oneof(
  fc.constantFrom('', ' ', '   ', '\t'),
  fc.tuple(digitos(0, 4), fc.constantFrom('a', 'x', 'Z', '-', '+', ';', '#', 'e'), digitos(0, 4))
    .map(([a, c, b]) => a + c + b)
    .filter((t) => /[a-zA-Z;#+]/.test(t) || /-\d*[a-z]/.test(t) || t.includes('-')),
  fc.tuple(fc.constantFrom('0', '00', '000'), fc.constantFrom('', ',0', ',00', '.0', '.00')).map(([a, b]) => a + b),
  fc.tuple(fc.integer({ min: 1, max: 1000000 }), separador, fc.constantFrom('', '5', '50')).map(([e, s, d]) => `-${e}${d ? s + d : ''}`),
  fc.tuple(fc.integer({ min: 0, max: 1000000 }), separador, digitos(3, 6)).map(([e, s, d]) => `${e}${s}${d}`)
);

// Feature: gestion-donaciones-certificados, Property 5: Validación del importe
// **Validates: Requirements 4.7, 4.8**
test('Feature: gestion-donaciones-certificados, Property 5: Validación del importe', () => {
  fc.assert(
    fc.property(importeValido, ({ texto, centimos }) => {
      const resultado = formato.eurosACentimos(texto);
      assert.ok(Number.isInteger(resultado) && resultado > 0);
      assert.strictEqual(resultado, centimos);
      const v = validadores.validarDonacion(donacionConImporte(texto), DONANTES, HOY);
      assert.strictEqual(v.errores.importe, undefined);
      assert.strictEqual(v.valido, true);
    }),
    { numRuns: 100 }
  );

  fc.assert(
    fc.property(importeInvalido, (texto) => {
      assert.strictEqual(formato.eurosACentimos(texto), null);
      const v = validadores.validarDonacion(donacionConImporte(texto), DONANTES, HOY);
      assert.strictEqual(v.valido, false);
      assert.ok(typeof v.errores.importe === 'string' && v.errores.importe.length > 0);
    }),
    { numRuns: 100 }
  );
});
