'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fc = require('fast-check');
const { normalizarNif } = require('../src/js/formato.js');
const { validarDonante } = require('../src/js/validadores.js');

const DIGITO = fc.constantFrom(...'0123456789'.split(''));
const LETRA = fc.constantFrom(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));
const digitos = (n) => fc.array(DIGITO, { minLength: n, maxLength: n }).map((a) => a.join(''));

const nifValido = fc.oneof(
  fc.tuple(digitos(8), LETRA).map(([d, l]) => d + l),
  fc.tuple(fc.constantFrom('X', 'Y', 'Z'), digitos(7), LETRA).map(([p, d, l]) => p + d + l)
);

// Variantes de escritura que normalizan al mismo NIF (espacios alrededor, minúsculas).
const variante = (nif) =>
  fc.tuple(fc.boolean(), fc.constantFrom('', ' ', '  ', '\t'), fc.constantFrom('', ' ', '\n')).map(
    ([minus, pre, post]) => pre + (minus ? nif.toLowerCase() : nif) + post
  );

const donanteExistente = nifValido.map((nif, i) => ({ id: 'd' + i, nombre: 'Existente', nif }));
const listaDonantes = fc.array(donanteExistente, { maxLength: 8 });

function nuevoDonante(nif) {
  return { nombre: 'Nuevo', nif, domicilio: 'Calle Mayor 1', consentimientoRgpd: true };
}

// Feature: gestion-donaciones-certificados, Property 4: Unicidad de NIF de Donante
// **Validates: Requirements 2.9**
test('Feature: gestion-donaciones-certificados, Property 4: Unicidad de NIF de Donante', () => {
  // NIF coincidente con uno existente (tras normalizar): inválido con error en nif.
  fc.assert(
    fc.property(
      fc.tuple(listaDonantes, nifValido, listaDonantes).chain(([antes, nif, despues]) =>
        variante(nif).map((texto) => ({
          lista: antes.concat([{ id: 'dup', nombre: 'Dup', nif }], despues),
          texto
        }))
      ),
      ({ lista, texto }) => {
        const r = validarDonante(nuevoDonante(texto), lista);
        assert.strictEqual(r.valido, false);
        assert.ok(typeof r.errores.nif === 'string' && r.errores.nif !== '', JSON.stringify({ lista, texto }));
      }
    ),
    { numRuns: 100 }
  );

  // NIF que no coincide con ninguno: sin error de duplicado (el donante es válido).
  fc.assert(
    fc.property(
      fc.tuple(listaDonantes, nifValido).filter(
        ([lista, nif]) => !lista.some((d) => normalizarNif(d.nif) === normalizarNif(nif))
      ),
      ([lista, nif]) => {
        const r = validarDonante(nuevoDonante(nif), lista);
        assert.strictEqual(r.errores.nif, undefined, JSON.stringify({ lista, nif }));
        assert.strictEqual(r.valido, true);
      }
    ),
    { numRuns: 100 }
  );
});
