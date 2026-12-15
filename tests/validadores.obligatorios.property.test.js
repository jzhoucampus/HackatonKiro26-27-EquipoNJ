'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fc = require('fast-check');
const { validarEntidad, validarDonante } = require('../src/js/validadores.js');

const DIGITO = fc.constantFrom(...'0123456789'.split(''));
const LETRA = fc.constantFrom(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));
const digitos = (n) => fc.array(DIGITO, { minLength: n, maxLength: n }).map((a) => a.join(''));

// NIF válido (DNI o NIE) para que solo fallen los campos que se pretende afectar.
const nifValido = fc.oneof(
  fc.tuple(digitos(8), LETRA).map(([d, l]) => d + l),
  fc.tuple(fc.constantFrom('X', 'Y', 'Z'), digitos(7), LETRA).map(([p, d, l]) => p + d + l)
);

// Texto con contenido (al menos un carácter que no es espacio en blanco).
const textoValido = fc.string({ minLength: 1, maxLength: 20 }).filter((s) => s.trim() !== '');
// Texto vacío o solo espacios en blanco.
const textoVacio = fc.array(fc.constantFrom('', ' ', '\t', '\n'), { maxLength: 5 }).map((a) => a.join(''));

// Para cada campo: [afectado, valor]. Si está afectado el valor falta; si no, es válido.
const campoTexto = fc.boolean().chain((falta) =>
  (falta ? textoVacio : textoValido).map((valor) => ({ falta, valor }))
);
const campoNif = fc.boolean().chain((falta) =>
  (falta ? textoVacio : nifValido).map((valor) => ({ falta, valor }))
);
const casilla = fc.boolean().map((marcada) => ({ falta: !marcada, valor: marcada }));

function afectados(campos) {
  return Object.keys(campos).filter((k) => campos[k].falta).sort();
}
function valores(campos) {
  const o = {};
  Object.keys(campos).forEach((k) => {
    o[k] = campos[k].valor;
  });
  return o;
}

const entidades = fc.record({
  denominacion: campoTexto,
  nif: campoNif,
  domicilio: campoTexto,
  acogidaLey49: casilla
});
const donantes = fc.record({
  nombre: campoTexto,
  nif: campoNif,
  domicilio: campoTexto,
  consentimientoRgpd: casilla
});

// Feature: gestion-donaciones-certificados, Property 2: Campos obligatorios y casillas
// **Validates: Requirements 1.4, 1.7, 2.5, 2.8**
test('Feature: gestion-donaciones-certificados, Property 2: Campos obligatorios y casillas', () => {
  fc.assert(
    fc.property(entidades, (campos) => {
      const esperado = afectados(campos);
      const r = validarEntidad(valores(campos));
      assert.deepStrictEqual(Object.keys(r.errores).sort(), esperado, JSON.stringify(valores(campos)));
      assert.strictEqual(r.valido, esperado.length === 0);
    }),
    { numRuns: 100 }
  );

  fc.assert(
    fc.property(donantes, (campos) => {
      const esperado = afectados(campos);
      const r = validarDonante(valores(campos), []);
      assert.deepStrictEqual(Object.keys(r.errores).sort(), esperado, JSON.stringify(valores(campos)));
      assert.strictEqual(r.valido, esperado.length === 0);
    }),
    { numRuns: 100 }
  );
});
