# Implementation Plan: Gestión de donaciones y certificados fiscales

## Overview

Se implementa en JavaScript puro, empezando por la lógica sin DOM (formato, validación, almacén, certificado), después el CSS y las páginas. Las pruebas basadas en propiedades usan fast-check con `node:test` y al menos 100 iteraciones. Las tareas marcadas con `*` son opcionales.

## Tasks

- [x] 1. Preparar la estructura del proyecto y los datos iniciales
  - [x] 1.1 Crear la estructura de carpetas y la configuración de pruebas
    - Crear `src/css`, `src/js`, `src/js/ui`, `src/img` y `tests/`.
    - Crear `package.json` en la raíz con `fast-check` como única dependencia de desarrollo y el script `test` con `node --test tests/`.
    - Definir el espacio de nombres global `ONG` con exportación opcional `module.exports` para las pruebas.
    - _Requirements: 11.1, 11.2, 11.3_
  - [x] 1.2 Crear `data/datos-iniciales.js`
    - Definir `window.DATOS_INICIALES` con una Entidad ficticia (NIF `G00000000`, `acogidaLey49: true`), 4 Donantes ficticios con consentimiento marcado y 6 Donaciones que usan las cuatro formas de pago.
    - Usar solo nombres inventados y NIF ficticios con formato válido.
    - _Requirements: 7.1, 7.2, 7.4, 7.5, 7.6, 11.4_

- [x] 2. Implementar formato y validación
  - [x] 2.1 Implementar `src/js/formato.js`
    - Implementar `eurosACentimos`, `centimosAEuros`, `isoAFechaEs`, `fechaEsAIso` y `normalizarNif`.
    - _Requirements: 4.12, 8.3, 8.4_
  - [x] 2.2 Escribir prueba de propiedad para el formato de importes
    - **Property 8: Formato de importes en euros**
    - **Validates: Requirements 4.12, 8.4**
  - [x] 2.3 Escribir prueba de propiedad para el formato de fechas
    - **Property 9: Formato de fechas día/mes/año**
    - **Validates: Requirements 8.3**
  - [x] 2.4 Implementar `src/js/validadores.js`
    - Implementar `esNifValido`, `esEmailValido`, `validarEntidad`, `validarDonante`, `validarDonacion` y `FORMAS_DE_PAGO`, con mensajes de error en español.
    - _Requirements: 1.4, 1.5, 1.7, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 4.2, 4.5, 4.6, 4.7, 4.8, 4.9_
  - [x] 2.5 Escribir prueba de propiedad para la validación de NIF
    - **Property 1: Validación de NIF por formato**
    - **Validates: Requirements 1.5, 2.6, 11.4**
  - [x] 2.6 Escribir prueba de propiedad para campos obligatorios y casillas
    - **Property 2: Campos obligatorios y casillas**
    - **Validates: Requirements 1.4, 1.7, 2.5, 2.8**
  - [x] 2.7 Escribir prueba de propiedad para el email opcional
    - **Property 3: Validación de email opcional**
    - **Validates: Requirements 2.7, 2.10**
  - [x] 2.8 Escribir prueba de propiedad para la unicidad de NIF
    - **Property 4: Unicidad de NIF de Donante**
    - **Validates: Requirements 2.9**
  - [x] 2.9 Escribir prueba de propiedad para la validación del importe
    - **Property 5: Validación del importe**
    - **Validates: Requirements 4.7, 4.8**
  - [x] 2.10 Escribir prueba de propiedad para la validación de la fecha
    - **Property 6: Validación de la fecha de la Donación**
    - **Validates: Requirements 4.6**
  - [x] 2.11 Escribir prueba de propiedad para donante y forma de pago obligatorios
    - **Property 7: Donante y forma de pago obligatorios**
    - **Validates: Requirements 4.5, 4.9**

- [x] 3. Checkpoint: formato y validación
  - Ejecutar `npm test` y comprobar que pasan todas las pruebas. Consultar al usuario si surge alguna duda.

- [x] 4. Implementar la persistencia en `localStorage`
  - [x] 4.1 Implementar `src/js/almacen.js`
    - Implementar `inicializar` (siembra si está vacío, conserva datos existentes, restaura ante datos corruptos), lectura y guardado de Entidad, y alta y consulta de Donantes y Donaciones con identificadores únicos.
    - Lanzar un error controlado si `localStorage` no está disponible o rechaza la escritura.
    - _Requirements: 1.2, 1.3, 2.4, 4.4, 7.1, 7.2, 7.3, 7.7, 7.8, 7.9, 11.5_
  - [-] 4.2 Escribir prueba de propiedad para la persistencia de ida y vuelta
    - **Property 10: Persistencia de ida y vuelta**
    - **Validates: Requirements 1.2, 1.3, 2.4, 4.4, 7.7**
  - [x] 4.3 Escribir prueba de propiedad para identificadores únicos y asociación
    - **Property 11: Identificadores únicos y asociación**
    - **Validates: Requirements 2.4, 4.4**
  - [x] 4.4 Escribir prueba de propiedad para la inicialización idempotente
    - **Property 12: Inicialización idempotente que respeta los datos**
    - **Validates: Requirements 7.1, 7.2, 7.3**
  - [x] 4.5 Escribir prueba de propiedad para la recuperación ante datos corruptos
    - **Property 13: Recuperación ante datos corruptos**
    - **Validates: Requirements 7.8**

- [x] 5. Implementar la lógica del certificado
  - [x] 5.1 Implementar `src/js/certificado.js`
    - Implementar `puedeEmitirse` y `construir` con los textos fijos del artículo 24, la mención del artículo 16 y el carácter irrevocable.
    - _Requirements: 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10, 5.15_
  - [ ]* 5.2 Escribir prueba de propiedad para el contenido del certificado
    - **Property 15: El certificado contiene todos los datos del artículo 24**
    - **Validates: Requirements 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10**
  - [ ]* 5.3 Escribir prueba de propiedad para el bloqueo de emisión
    - **Property 16: Bloqueo de emisión con Ficha_Entidad incompleta**
    - **Validates: Requirements 5.15**

- [x] 6. Checkpoint: lógica completa
  - Ejecutar `npm test` y comprobar que pasan todas las pruebas. Consultar al usuario si surge alguna duda.

- [x] 7. Crear la base visual y los componentes comunes
  - [x] 7.1 Crear `src/css/estilos.css`
    - Definir colores con contraste mínimo 4,5:1, `:focus-visible`, áreas táctiles de 44 px, diseño de una columna bajo 600 px, tablas apiladas y reglas `@media print` que ocultan cabecera, navegación, botones, avisos y pie con texto negro sobre fondo blanco.
    - _Requirements: 3.4, 5.12, 5.13, 6.6, 9.2, 9.3, 10.1, 10.2, 10.4_
  - [x] 7.2 Implementar `src/js/ui/comun.js`
    - Pintar la cabecera con la Navegación y `aria-current="page"`, el enlace "Saltar al contenido", el Pie_Legal con enlaces a Aviso Legal y Política de Privacidad y la región `aria-live`.
    - Implementar `mostrarAviso` y `mostrarErrores` (con `aria-describedby` y foco en el primer campo con error). Insertar datos del usuario solo con `textContent`.
    - Llamar a `ONG.almacen.inicializar()` y mostrar el aviso si se restauraron los datos.
    - _Requirements: 6.1, 6.2, 7.8, 7.9, 8.1, 9.7, 9.8, 9.9, 9.10_

- [x] 8. Construir las páginas
  - [x] 8.1 Crear `entidad.html` y `js/ui/pagina-entidad.js`
    - Formulario de la Ficha_Entidad con etiquetas, casilla de acogida a la Ley 49/2002, validación, guardado y confirmación.
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 8.2, 9.4, 9.6, 10.3_
  - [x] 8.2 Crear `donantes.html` y `js/ui/pagina-donantes.js`
    - Formulario de alta con casilla de consentimiento desmarcada, información básica de protección de datos con enlace a la Política de Privacidad, validación, listado actualizado sin recargar y mensaje de lista vacía.
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 3.1, 3.2, 3.3, 8.2, 9.4, 9.6, 10.3_
  - [x] 8.3 Crear `donaciones.html` y `js/ui/pagina-donaciones.js`
    - Formulario con selector de Donante, fecha, importe y Forma_de_Pago, aviso si no hay donantes, listado con importes y fechas formateados y botón "Emitir certificado" en cada fila.
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10, 4.11, 4.12, 5.1, 5.2, 8.2, 8.3, 8.4, 9.4, 9.6, 10.3_
  - [ ]* 8.4 Escribir prueba de propiedad para los listados
    - **Property 14: Los listados reflejan todos los datos**
    - **Validates: Requirements 3.1, 4.3, 4.11, 5.1**
  - [x] 8.5 Crear `certificado.html` y `js/ui/pagina-certificado.js`
    - Leer el `id` de la URL, comprobar `puedeEmitirse`, pintar el certificado con `construir`, ofrecer el botón "Imprimir" (`window.print()`) y mostrar los errores de identificador inexistente y de Ficha_Entidad incompleta con sus enlaces.
    - _Requirements: 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10, 5.11, 5.12, 5.13, 5.14, 5.15, 6.1, 8.2, 9.6_
  - [x] 8.6 Crear `index.html`, `aviso-legal.html` y `privacidad.html`
    - Página de inicio con resumen y accesos, y textos legales orientativos en español que indiquen expresamente su carácter orientativo.
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 8.1, 8.2, 9.6_

- [ ] 9. Pruebas estáticas y documentación
  - [ ]* 9.1 Escribir pruebas estáticas de HTML, CSS y datos iniciales
    - Comprobar en cada página `lang="es"`, `<header>`, `<main>`, `<footer>`, un único `<h1>`, enlace de salto, viewport, `label` por campo y `alt` por imagen.
    - Comprobar en el CSS `:focus-visible`, `min-height: 44px`, la regla bajo 600 px, las reglas de impresión y el contraste de los colores.
    - Comprobar los Datos_Iniciales: 4 Donantes, 6 Donaciones, cuatro formas de pago, consentimiento marcado, NIF válidos y sin campos extra.
    - _Requirements: 5.12, 5.13, 6.1, 6.2, 6.6, 7.5, 7.6, 8.2, 9.2, 9.3, 9.4, 9.5, 9.6, 9.9, 10.2, 10.3, 10.4, 11.4, 11.5_
  - [ ] 9.2 Actualizar el `README.md` con las instrucciones de arranque y las listas de comprobación
    - Explicar cómo abrir `src/index.html`, cómo ejecutar `npm test`, y añadir las listas de accesibilidad y de diseño responsive, con la nota de que los datos y textos legales son ficticios y orientativos.
    - _Requirements: 7.4, 8.1, 9.1, 10.1, 11.3_

- [ ] 10. Checkpoint final
  - Ejecutar `npm test`, revisar la lista de comprobación manual del README (teclado, 320 px, vista previa de impresión) y consultar al usuario si surge alguna duda.

## Notes

- Las tareas con `*` son opcionales y pueden omitirse para un MVP más rápido.
- Cada tarea cita los requisitos que cubre. Las pruebas de propiedades citan la propiedad del diseño que verifican.
- Los checkpoints son puntos de validación incremental.

## Task Dependency Graph

```json
{
"waves": [
  { "id": 0, "tasks": ["1.1"] },
  { "id": 1, "tasks": ["1.2", "2.1", "7.1"] },
  { "id": 2, "tasks": ["2.2", "2.3", "2.4", "4.1", "5.1"] },
  { "id": 3, "tasks": ["2.5", "2.6", "2.7", "2.8", "2.9", "2.10", "2.11", "4.2", "4.3", "4.4", "4.5", "5.2", "5.3", "7.2"] },
  { "id": 4, "tasks": ["3", "6"] },
  { "id": 5, "tasks": ["8.1", "8.2", "8.3", "8.5", "8.6"] },
  { "id": 6, "tasks": ["8.4", "9.1", "9.2"] },
  { "id": 7, "tasks": ["10"] }
]
}
```
