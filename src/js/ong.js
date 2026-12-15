/*
 * Espacio de nombres global ONG.
 * Scripts clásicos (sin módulos ES) para funcionar al abrir el sitio con file://.
 *
 * Patrón que siguen los módulos de lógica (validadores, formato, almacen, certificado):
 *
 *   (function (raiz) {
 *     var ONG = raiz.ONG = raiz.ONG || {};
 *     ONG.modulo = { ... };
 *     if (typeof module !== 'undefined' && module.exports) {
 *       module.exports = ONG.modulo;   // exportación opcional para las pruebas con Node
 *     }
 *   })(typeof window !== 'undefined' ? window : globalThis);
 */
(function (raiz) {
  'use strict';

  var ONG = raiz.ONG = raiz.ONG || {};

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ONG;
  }
})(typeof window !== 'undefined' ? window : globalThis);
