'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fc = require('fast-check');
const { esEmailValido, validarDonante } = require('../src/js/validadores.js');

const ALFA = fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789._-+'.split(''));
const parte = fc.array(ALFA, { minLength: 1, maxLength: 8 }).map((a) => a.join('')).filter((s) => !s.includes('.'));
const local = fc.array(ALFA, { minLength: 1, maxLength: 8 }).map((a) => a.join(''));

// Emails con formato local@dominio.tld (con uno o más niveles de dominio).
const emailValido = fc
  .tuple(local, fc.array(parte, { minLength: 2, maxLength: 3 }))
  .map(([l, ps]) => l + '@' + ps.join('.'));

// Cadenas arbitrarias, cadenas con caracteres propios de emails y emails válidos.
const CARACTERES_EMAIL = fc.constantFrom(...'ab1@. -_\t'.split(''));
const cadenaCercana = fc.array(CARACTERES_EMAIL, { maxLength: 12 }).map((a) => a.join(''));
const cadenas = fc.oneof(fc.string({ maxLength: 20 }), cadenaCercana, emailValido);

// Oráculo independiente: formato local@dominio.tld tras recortar espacios.
function esperadoValido(texto) {
  const t = texto.trim();
  if (t === '') {
    return true;
  }
  const trozos = t.split('@');
  if (trozos.length !== 2) {
    return false;
  }
  const [loc, dominio] = trozos;
  if (loc === '' || /\s/.test(loc)) {
    return false;
  }
  const etiquetas = dominio.split('.');
  return etiquetas.length >= 2 && etiquetas.every((e) => e !== '' && !/\s/.test(e));
}

const NIF_VALIDO = '12345678Z';

// Feature: gestion-donaciones-certificados, Property 3: Validación de email opcional
// **Validates: Requirements 2.7, 2.10**
test('Feature: gestion-donaciones-certificados, Property 3: Validación de email opcional', () => {
  fc.assert(
    fc.property(cadenas, (email) => {
      const esperado = esperadoValido(email);
      assert.strictEqual(esEmailValido(email), esperado, JSON.stringify(email));

      const r = validarDonante(
        { nombre: 'Ana Prueba', nif: NIF_VALIDO, domicilio: 'Calle Falsa 1', email, consentimientoRgpd: true },
        []
      );
      assert.strictEqual(r.valido, esperado, JSON.stringify(email));
      assert.strictEqual('email' in r.errores, !esperado, JSON.stringify(email));
    }),
    { numRuns: 100 }
  );

  // El email vacío siempre es válido.
  fc.assert(
    fc.property(fc.array(fc.constantFrom('', ' ', '\t', '\n'), { maxLength: 5 }).map((a) => a.join('')), (vacio) => {
      assert.strictEqual(esEmailValido(vacio), true);
    }),
    { numRuns: 100 }
  );
});
