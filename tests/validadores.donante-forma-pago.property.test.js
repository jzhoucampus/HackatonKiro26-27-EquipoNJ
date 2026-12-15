'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fc = require('fast-check');
const { validarDonacion } = require('../src/js/validadores.js');

const FORMAS = ['Transferencia', 'Tarjeta', 'Bizum', 'Domiciliación'];
const HOY = '2025-06-15';

const listaDonantes = fc
  .uniqueArray(fc.string({ minLength: 1, maxLength: 12 }).filter((s) => s.trim() !== ''), { maxLength: 8 })
  .map((ids) => ids.map((id) => ({ id })));

// Forma de pago fuera de las cuatro permitidas (incluye vacío y variantes de mayúsculas).
const formaInvalida = fc.oneof(
  fc.string({ maxLength: 15 }).filter((s) => !FORMAS.includes(s)),
  fc.constantFrom('', 'transferencia', 'BIZUM', 'Efectivo', 'Domiciliacion', undefined, null)
);

// Resto de campos válidos, para aislar los campos bajo prueba.
const base = { fecha: '2025-01-10', importe: '25,00' };

// Feature: gestion-donaciones-certificados, Property 7: Donante y forma de pago obligatorios
// **Validates: Requirements 4.5, 4.9**
test('Feature: gestion-donaciones-certificados, Property 7: Donante y forma de pago obligatorios', () => {
  fc.assert(
    fc.property(
      listaDonantes,
      fc.string({ maxLength: 12 }),
      fc.option(fc.nat(), { nil: undefined }),
      fc.oneof(fc.constantFrom(...FORMAS), formaInvalida),
      (donantes, idAjeno, indice, formaPago) => {
        // Elige un id existente (si hay y el índice lo permite) o uno ajeno a la lista.
        const existente = donantes.length > 0 && indice !== undefined;
        const donanteId = existente
          ? donantes[indice % donantes.length].id
          : donantes.some((d) => d.id === idAjeno)
            ? undefined
            : idAjeno;

        const r = validarDonacion({ ...base, donanteId, formaPago }, donantes, HOY);

        assert.strictEqual('donanteId' in r.errores, !existente, 'donanteId');
        assert.strictEqual('formaPago' in r.errores, !FORMAS.includes(formaPago), 'formaPago');
        if (!existente || !FORMAS.includes(formaPago)) {
          assert.strictEqual(r.valido, false);
        } else {
          assert.strictEqual(r.valido, true);
        }
      }
    ),
    { numRuns: 100 }
  );
});
