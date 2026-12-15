'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fc = require('fast-check');
const { esNifValido } = require('../src/js/validadores.js');

const DIGITO = fc.constantFrom(...'0123456789'.split(''));
const LETRA = fc.constantFrom(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));
const digitos = (n) => fc.array(DIGITO, { minLength: n, maxLength: n }).map((a) => a.join(''));

const dni = fc.tuple(digitos(8), LETRA).map(([d, l]) => d + l);
const nie = fc.tuple(fc.constantFrom('X', 'Y', 'Z'), digitos(7), LETRA).map(([p, d, l]) => p + d + l);
const cif = fc
  .tuple(
    fc.constantFrom(...'ABCDEFGHJNPQRSUVW'.split('')),
    digitos(7),
    fc.constantFrom(...'0123456789ABCDEFGHIJ'.split(''))
  )
  .map(([p, d, c]) => p + d + c);

const valido = fc.oneof(dni, nie, cif);
// Espacios en los extremos y variación de mayúsculas/minúsculas.
const espacios = fc.array(fc.constantFrom(' ', '\t', '\n'), { maxLength: 3 }).map((a) => a.join(''));
const validoConRuido = fc
  .tuple(valido, espacios, espacios, fc.boolean())
  .map(([n, pre, post, minus]) => pre + (minus ? n.toLowerCase() : n) + post);

// Cadenas con longitud, prefijo o caracteres incorrectos.
const longitudIncorrecta = fc.oneof(
  fc.tuple(digitos(7), LETRA).map(([d, l]) => d + l), // DNI corto
  fc.tuple(digitos(9), LETRA).map(([d, l]) => d + l), // DNI largo
  fc.tuple(fc.constantFrom('X', 'Y', 'Z'), digitos(6), LETRA).map(([p, d, l]) => p + d + l), // NIE corto
  fc.tuple(fc.constantFrom('X', 'Y', 'Z'), digitos(8), LETRA).map(([p, d, l]) => p + d + l), // NIE largo
  fc.tuple(fc.constantFrom('A', 'B', 'G'), digitos(6), fc.constantFrom('0', 'A')).map(([p, d, c]) => p + d + c), // CIF corto
  fc.tuple(fc.constantFrom('A', 'B', 'G'), digitos(8), fc.constantFrom('0', 'A')).map(([p, d, c]) => p + d + c) // CIF largo
);
const prefijoIncorrecto = fc.oneof(
  // Prefijo que no es de NIE (XYZ) ni de CIF.
  fc.tuple(fc.constantFrom('I', 'K', 'L', 'M', 'O', 'T'), digitos(7), fc.constantFrom('0', '5', 'A')).map(([p, d, c]) => p + d + c)
);
const caracterIncorrecto = fc.oneof(
  fc.tuple(digitos(8), fc.constantFrom('0', '5', '9', '#', '.', 'Ñ')).map(([d, c]) => d + c), // DNI sin letra final
  fc.tuple(fc.constantFrom('X', 'Y', 'Z'), digitos(7), fc.constantFrom('1', '_', '.')).map(([p, d, c]) => p + d + c),
  fc.tuple(fc.constantFrom('A', 'B', 'G'), digitos(7), fc.constantFrom('K', 'Z', '#')).map(([p, d, c]) => p + d + c),
  fc.tuple(digitos(4), fc.constantFrom('A', '.', '#'), digitos(3), LETRA).map(([a, c, b, l]) => a + c + b + l)
);
const rechazado = fc.oneof(
  fc.constant(''),
  longitudIncorrecta,
  prefijoIncorrecto,
  caracterIncorrecto
);

// Oráculo: normalización idéntica a ONG.formato.normalizarNif
// (trim, mayúsculas y eliminación de espacios/guiones internos) + formatos DNI/NIE/CIF.
function oraculo(texto) {
  const n = texto.trim().toUpperCase().replace(/[\s-]/g, '');
  return /^\d{8}[A-Z]$/.test(n) || /^[XYZ]\d{7}[A-Z]$/.test(n) || /^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/.test(n);
}

// Feature: gestion-donaciones-certificados, Property 1: Validación de NIF por formato
// **Validates: Requirements 1.5, 2.6, 11.4**
test('Feature: gestion-donaciones-certificados, Property 1: Validación de NIF por formato', () => {
  // Cadenas válidas en cualquier formato (con espacios y minúsculas) se aceptan.
  fc.assert(
    fc.property(validoConRuido, (s) => {
      assert.strictEqual(esNifValido(s), true, JSON.stringify(s));
    }),
    { numRuns: 100 }
  );

  // Cadenas con longitud, prefijo o caracteres incorrectos se rechazan.
  fc.assert(
    fc.property(rechazado, (s) => {
      assert.strictEqual(oraculo(s), false, 'el generador produjo un NIF válido: ' + JSON.stringify(s));
      assert.strictEqual(esNifValido(s), false, JSON.stringify(s));
    }),
    { numRuns: 100 }
  );

  // Cualquier cadena: esNifValido coincide con el oráculo (si y solo si).
  fc.assert(
    fc.property(fc.oneof(fc.string({ maxLength: 14 }), fc.stringMatching(/^[0-9A-Za-z \-]{0,12}$/), validoConRuido), (s) => {
      assert.strictEqual(esNifValido(s), oraculo(s), JSON.stringify(s));
    }),
    { numRuns: 100 }
  );
});
