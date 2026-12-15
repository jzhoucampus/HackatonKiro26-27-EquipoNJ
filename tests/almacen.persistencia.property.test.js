'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fc = require('fast-check');
const { crearLocalStorageSimulado, cargarAlmacen } = require('./helpers/local-storage-simulado.js');

const texto = fc.string({ minLength: 1, maxLength: 20 });

const entidad = fc.record({
  denominacion: texto,
  nif: texto,
  domicilio: texto,
  acogidaLey49: fc.boolean()
});

const donanteDatos = fc.record({
  nombre: texto,
  nif: texto,
  domicilio: texto,
  email: fc.string({ maxLength: 20 }),
  consentimientoRgpd: fc.boolean()
});

const donacionDatos = fc.record({
  donanteId: texto,
  fecha: fc.date({ min: new Date('2000-01-01'), max: new Date('2100-01-01'), noInvalidDate: true })
    .map((d) => d.toISOString().slice(0, 10)),
  importeCentimos: fc.integer({ min: 1, max: 100000000 }),
  formaPago: fc.constantFrom('transferencia', 'tarjeta', 'efectivo', 'bizum')
});

// Feature: gestion-donaciones-certificados, Property 10: Persistencia de ida y vuelta
// **Validates: Requirements 1.2, 1.3, 2.4, 4.4, 7.7**
test('Feature: gestion-donaciones-certificados, Property 10: Persistencia de ida y vuelta', () => {
  fc.assert(
    fc.property(
      entidad,
      fc.array(donanteDatos, { maxLength: 8 }),
      fc.array(donacionDatos, { maxLength: 8 }),
      (ent, donantes, donaciones) => {
        const storage = crearLocalStorageSimulado();
        const almacen = cargarAlmacen(storage);

        const entGuardada = almacen.guardarEntidad(ent);
        const donantesGuardados = donantes.map((d) => almacen.crearDonante(d));
        const donacionesGuardadas = donaciones.map((d) => almacen.crearDonacion(d));

        assert.deepStrictEqual(entGuardada, ent);

        const comprobar = (a) => {
          assert.deepStrictEqual(a.leerEntidad(), ent);
          assert.deepStrictEqual(a.listarDonantes(), donantesGuardados);
          assert.deepStrictEqual(a.listarDonaciones(), donacionesGuardadas);
          donantesGuardados.forEach((d) => assert.deepStrictEqual(a.obtenerDonante(d.id), d));
          donacionesGuardadas.forEach((d) => assert.deepStrictEqual(a.obtenerDonacion(d.id), d));
        };

        comprobar(almacen);

        // Recarga: nueva instancia del módulo sobre el mismo localStorage.
        const recargado = cargarAlmacen(storage);
        assert.notStrictEqual(recargado, almacen);
        comprobar(recargado);

        // Los datos se conservan con los mismos datos de entrada (sin id) y ids únicos.
        donantesGuardados.forEach((d, i) => {
          const { id, ...resto } = d;
          assert.deepStrictEqual(resto, donantes[i]);
        });
        assert.strictEqual(new Set(donantesGuardados.map((d) => d.id)).size, donantes.length);
        assert.strictEqual(new Set(donacionesGuardadas.map((d) => d.id)).size, donaciones.length);
      }
    ),
    { numRuns: 100 }
  );
});
