/*
 * Datos iniciales ficticios de demostración (equivalentes a data/mock-data.json).
 * Se define como script clásico para que funcione al abrir el sitio con file:// (fetch no está disponible).
 * Todos los nombres, NIF y domicilios son inventados. Los importes están en céntimos enteros.
 * Formas de pago admitidas: Transferencia, Tarjeta, Bizum, Domiciliación.
 */
(function (raiz) {
  'use strict';
  var DATOS_INICIALES = {
    entidad: {
      denominacion: 'Fundación Puente Solidario Aragón',
      nif: 'G00000000',
      domicilio: 'Calle de la Solidaridad, 14, 50001 Zaragoza',
      email: 'contacto@puentesolidario-ejemplo.org',
      telefono: '976 00 00 00',
      representante: 'Laura Gómez Martínez (Directora General)',
      acogidaLey49: true
    },
    donantes: [
      { id: 'DON-001', nombre: 'Carlos Mendoza Ruiz', nif: '00000001T', domicilio: 'Avenida Goya, 45, 3º B, 50006 Zaragoza', email: 'carlos.mendoza@ejemplo.com', consentimientoRgpd: true },
      { id: 'DON-002', nombre: 'Elena Navarro Gil', nif: '00000002R', domicilio: 'Calle Alfonso I, 22, 2º A, 50003 Zaragoza', email: 'elena.navarro@ejemplo.com', consentimientoRgpd: true },
      { id: 'DON-003', nombre: 'Tecnologías del Ebro S.L.', nif: 'B00000001', domicilio: 'Polígono Industrial Plaza, Nave 8, 50197 Zaragoza', email: 'administracion@tecebro-ejemplo.es', consentimientoRgpd: true },
      { id: 'DON-004', nombre: 'Javier Serrano López', nif: '00000003W', domicilio: 'Paseo Sagasta, 18, 4º D, 50008 Zaragoza', email: 'javier.serrano@ejemplo.com', consentimientoRgpd: true },
      { id: 'DON-005', nombre: 'Consultoría Norte Innovadora S.A.', nif: 'A00000002', domicilio: 'Calle Coso, 67, Planta 3, 50001 Zaragoza', email: 'rse@norteinnovadora-ejemplo.com', consentimientoRgpd: true }
    ],
    donaciones: [
      { id: 'CERT-2025-001', donanteId: 'DON-001', fecha: '2025-02-14', importeCentimos: 15000, formaPago: 'Transferencia', concepto: 'Donación dineraria irrevocable para proyectos de inclusión social' },
      { id: 'CERT-2025-002', donanteId: 'DON-001', fecha: '2025-09-20', importeCentimos: 10000, formaPago: 'Bizum', concepto: 'Donación dineraria irrevocable campaña vuelta al cole' },
      { id: 'CERT-2025-003', donanteId: 'DON-002', fecha: '2025-04-11', importeCentimos: 25000, formaPago: 'Domiciliación', concepto: 'Aportación anual irrevocable de socia colaboradora' },
      { id: 'CERT-2025-004', donanteId: 'DON-003', fecha: '2025-11-30', importeCentimos: 120000, formaPago: 'Transferencia', concepto: 'Donación dineraria irrevocable programa equipamiento digital' },
      { id: 'CERT-2026-001', donanteId: 'DON-001', fecha: '2026-01-25', importeCentimos: 18000, formaPago: 'Tarjeta', concepto: 'Donación dineraria irrevocable campaña invierno' },
      { id: 'CERT-2026-002', donanteId: 'DON-004', fecha: '2026-03-08', importeCentimos: 7500, formaPago: 'Bizum', concepto: 'Donación dineraria irrevocable apoyo comunitario' },
      { id: 'CERT-2026-003', donanteId: 'DON-005', fecha: '2026-06-15', importeCentimos: 250000, formaPago: 'Transferencia', concepto: 'Donación dineraria irrevocable programa becas educativas' },
      { id: 'CERT-2026-004', donanteId: 'DON-003', fecha: '2026-10-02', importeCentimos: 85000, formaPago: 'Transferencia', concepto: 'Donación dineraria irrevocable otoño 2026' }
    ]
  };
  raiz.DATOS_INICIALES = DATOS_INICIALES;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = DATOS_INICIALES;
  }
})(typeof window !== 'undefined' ? window : globalThis);