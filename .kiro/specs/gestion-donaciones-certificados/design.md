# Design Document

## Overview

La Aplicación es un sitio estático multipágina en HTML5, CSS3 y JavaScript puro, bajo `src/`, sin frameworks de interfaz. Los datos viven en `localStorage` y se inicializan desde `data/datos-iniciales.js`. La lógica (validación, formato, persistencia, generación del texto del certificado) se separa de la interfaz en módulos sin dependencias del DOM, para poder probarla con Node.

### Decisiones clave

| Decisión | Alternativa descartada | Motivo |
|---|---|---|
| Páginas HTML separadas, una por vista, con un `<h1>` cada una | SPA con enrutado por hash | Cumple "un único `<h1>` por página" y el pie en todas las páginas sin lógica extra; cada página es sencilla de revisar. |
| Scripts clásicos con un espacio de nombres global `ONG` (patrón IIFE con exportación opcional `module.exports`) | Módulos ES (`type="module"`) | Los módulos ES fallan al abrir `file://` en Chrome, y el requisito 11.3 exige funcionar sin servidor. |
| Datos iniciales en `data/datos-iniciales.js` que define `window.DATOS_INICIALES` | `fetch` de un JSON | `fetch` no funciona en `file://`. La regla del proyecto exige usar los datos de `data/`. |
| Validación de NIF solo por formato (sin letra de control) | Algoritmo completo de dígito de control | Los NIF son ficticios (por ejemplo `G00000000`) y no superarían el cálculo de control. |
| Importes guardados en céntimos enteros | `number` decimal | Evita errores de coma flotante y facilita comprobar los dos decimales. |
| Certificado en `certificado.html?id=<donacion>` con la hoja `@media print` | Generar PDF | El PDF es una mejora fuera del alcance. Imprimir permite "Guardar como PDF" del navegador. |

## Architecture

```mermaid
flowchart TD
  subgraph Paginas["Páginas HTML (src/)"]
    P1[index.html Inicio]
    P2[entidad.html]
    P3[donantes.html]
    P4[donaciones.html]
    P5[certificado.html]
    P6[aviso-legal.html]
    P7[privacidad.html]
  end
  subgraph UI["Capa de interfaz (js/ui/)"]
    U1[comun.js: cabecera, pie, avisos aria-live]
    U2[pagina-entidad.js]
    U3[pagina-donantes.js]
    U4[pagina-donaciones.js]
    U5[pagina-certificado.js]
  end
  subgraph Logica["Lógica sin DOM (js/)"]
    L1[validadores.js]
    L2[formato.js]
    L3[almacen.js]
    L4[certificado.js]
  end
  D[(data/datos-iniciales.js)]
  LS[(localStorage)]
  Paginas --> UI
  UI --> Logica
  L3 --> LS
  L3 --> D
```

Flujo de arranque de cada página: cargar `datos-iniciales.js` y los módulos, llamar a `ONG.almacen.inicializar()`, renderizar cabecera y pie, y ejecutar el script de la página.

### Estructura de ficheros

```text
src/
  index.html  entidad.html  donantes.html  donaciones.html
  certificado.html  aviso-legal.html  privacidad.html
  css/estilos.css        (tokens, layout responsive, foco, @media print)
  js/validadores.js  js/formato.js  js/almacen.js  js/certificado.js
  js/ui/comun.js  js/ui/pagina-*.js
  img/                   (logotipo con alt)
data/datos-iniciales.js
tests/                   (pruebas con node:test y fast-check)
```

## Components and Interfaces

### `validadores.js`

Funciones puras que devuelven un objeto `{ valido: boolean, errores: { [campo]: string } }`. Los mensajes están en español.

```js
ONG.validadores = {
  esNifValido(texto),                       // boolean, formato NIF/NIE/CIF
  esEmailValido(texto),                     // boolean
  validarEntidad(entidad),                  // Resultado
  validarDonante(donante, donantesExistentes),
  validarDonacion(datos, donantes, hoyISO), // hoyISO = 'AAAA-MM-DD'
  FORMAS_DE_PAGO                            // ['Transferencia','Tarjeta','Bizum','Domiciliación']
}
```

Formato de NIF aceptado, tras `trim` y paso a mayúsculas: DNI `8 dígitos + letra`, NIE `[XYZ] + 7 dígitos + letra`, CIF `[ABCDEFGHJNPQRSUVW] + 7 dígitos + [0-9A-J]`.

### `formato.js`

```js
ONG.formato = {
  eurosACentimos(texto),   // '12,50' | '12.5' -> 1250, o null si es inválido (no numérico, >2 decimales)
  centimosAEuros(n),       // 1250 -> '12,50 €' (separador de miles con punto)
  isoAFechaEs(iso),        // '2026-12-15' -> '15/12/2026'
  fechaEsAIso(texto),      // inversa
  normalizarNif(texto)     // trim + mayúsculas + sin espacios ni guiones
}
```

### `almacen.js`

```js
ONG.almacen = {
  inicializar(),                 // siembra si no hay datos; devuelve { restaurado: boolean }
  leerEntidad(), guardarEntidad(entidad),
  listarDonantes(), crearDonante(datos),     // asigna id único
  listarDonaciones(), crearDonacion(datos),  // asigna id único
  obtenerDonacion(id), obtenerDonante(id)
}
```

Claves de `localStorage`: `ong.entidad`, `ong.donantes`, `ong.donaciones`, `ong.version`. Cada operación de escritura lanza un error controlado si el almacenamiento no está disponible. La interfaz lo captura y muestra el mensaje (requisito 7.9).

### `certificado.js`

```js
ONG.certificado = {
  puedeEmitirse(entidad),                        // { ok, motivo }
  construir(entidad, donante, donacion, hoyISO)  // objeto con secciones y textos
}
```

El objeto devuelto contiene los textos fijos y los datos variables, y la interfaz solo los pinta. Esto permite probar el contenido legal sin DOM.

Textos legales fijos (constantes):

- Base legal: "Certificado de donación emitido conforme al artículo 24 de la Ley 49/2002, de 23 de diciembre, de régimen fiscal de las entidades sin fines lucrativos y de los incentivos fiscales al mecenazgo."
- Entidad beneficiaria: "La entidad está incluida entre las entidades sin fines lucrativos reguladas en el artículo 16 de la Ley 49/2002, beneficiarias del mecenazgo."
- Irrevocabilidad: "La donación tiene carácter irrevocable."

### Capa de interfaz

- `comun.js` pinta `<header>` con Navegación (Inicio, Entidad, Donantes, Donaciones) y `aria-current="page"`, el enlace "Saltar al contenido", el Pie_Legal y la región `aria-live="polite"` para avisos. Expone `mostrarAviso(texto, tipo)` y `mostrarErrores(formulario, errores)`, que enlaza cada error con `aria-describedby` y mueve el foco al primer campo con error.
- `pagina-donaciones.js` pinta el listado con un botón "Emitir certificado" por fila, que navega a `certificado.html?id=<id>`.
- `pagina-certificado.js` lee `id` de la URL, valida la Ficha_Entidad con `puedeEmitirse`, pinta el certificado y ofrece el botón "Imprimir" que llama a `window.print()`.
- Los listados usan una tabla en pantallas anchas. Por debajo de 600 px cada fila se muestra como tarjeta apilada mediante CSS, sin desplazamiento horizontal.

### CSS

- Variables de color con contraste de al menos 4,5:1 sobre el fondo. Los colores se comprueban en las pruebas.
- `:focus-visible` con contorno de 3 px y desplazamiento.
- Botones, enlaces de navegación, `input`, `select` y casillas con `min-height: 44px` y `min-width: 44px`.
- `@media (max-width: 599px)`: formularios en una columna, tablas apiladas.
- `@media print`: `display: none` para `header`, `nav`, `footer`, `.no-imprimir`, botones y avisos. Fondo blanco, texto `#000`, ancho de página completo.

## Data Models

```js
// Entidad (única)
{ denominacion: string, nif: string, domicilio: string, acogidaLey49: boolean }

// Donante
{ id: string, nombre: string, nif: string, domicilio: string,
  email: string,            // puede ser ''
  consentimientoRgpd: boolean }

// Donación
{ id: string, donanteId: string, fecha: 'AAAA-MM-DD',
  importeCentimos: number,  // entero > 0
  formaPago: 'Transferencia' | 'Tarjeta' | 'Bizum' | 'Domiciliación' }
```

El modelo de Donante contiene solo los campos necesarios para el certificado y el RGPD (requisito 11.5). El identificador se genera con `crypto.randomUUID()` si existe, o con un contador más marca de tiempo en caso contrario. Los Datos_Iniciales cumplen: 4 Donantes (personas y una razón social), 6 Donaciones que cubren las cuatro formas de pago, todos con `consentimientoRgpd: true`, y una Entidad ficticia con `acogidaLey49: true`.

## Error Handling

| Situación | Comportamiento |
|---|---|
| Campo obligatorio vacío o formato inválido (NIF, email, importe, fecha) | El formulario no se guarda. Se muestra un mensaje en español junto al campo, enlazado con `aria-describedby`, y el foco va al primer campo con error. |
| NIF de donante duplicado | Error en el campo NIF. |
| Consentimiento o acogida a la Ley 49/2002 sin marcar | Error junto a la casilla. |
| Sin donantes al registrar una donación | Aviso en español con enlace a la página de donantes. El formulario queda deshabilitado. |
| `certificado.html` con `id` inexistente | Mensaje de error y enlace al listado de donaciones. |
| Ficha_Entidad incompleta o sin acogida a la Ley 49/2002 | No se emite el certificado. Mensaje con enlace a la ficha. |
| JSON de `localStorage` ilegible o con estructura inválida | Se restauran los Datos_Iniciales y se muestra un aviso en español. |
| `localStorage` no disponible o escritura rechazada (por ejemplo cuota llena) | Aviso de error en español. Los datos escritos en el formulario se conservan en pantalla. |

La validación se ejecuta antes de escribir. Los datos del usuario se insertan en el DOM con `textContent`, nunca con `innerHTML`, para evitar inyección de HTML.

## Testing Strategy

Se usa el ejecutor `node:test` de Node.js y la biblioteca de pruebas basadas en propiedades **fast-check**, solo como dependencia de desarrollo en `tests/`. Cada propiedad se ejecuta con al menos 100 iteraciones (`numRuns: 100`). Cada prueba lleva la etiqueta `Feature: gestion-donaciones-certificados, Property N: <texto>`. `localStorage` se simula con un objeto en memoria.

**Pruebas basadas en propiedades** (lógica pura): las Propiedades 1 a 16 de la sección siguiente.

**Pruebas de ejemplo y estáticas** (HTML y CSS), con un script Node que lee los ficheros de `src/`:

- Cada página tiene `<html lang="es">`, `<header>`, `<main>`, `<footer>`, un único `<h1>`, el enlace "Saltar al contenido" y la meta de viewport (6.1, 6.2, 8.2, 9.6, 9.9, 10.3).
- Cada `input`, `select` y `textarea` tiene un `label` asociado y cada `img` tiene `alt` (9.4, 9.5).
- El CSS contiene `:focus-visible`, `min-height: 44px`, la regla de una columna bajo 600 px y las reglas `@media print` que ocultan navegación, botones y pie (5.12, 5.13, 6.6, 9.2, 10.2, 10.4).
- Los pares de color del CSS cumplen un contraste de al menos 4,5:1 (9.3).
- Los Datos_Iniciales: 4 Donantes, 6 Donaciones, cuatro formas de pago cubiertas, consentimiento marcado, NIF válidos y claves de Donante sin campos extra (7.1, 7.2, 7.5, 7.6, 11.4, 11.5).
- Con un DOM simulado: casilla de consentimiento desmarcada por defecto, `window.print` invocado al pulsar "Imprimir", región `aria-live` presente y foco en el primer campo con error (2.2, 5.11, 9.7, 9.8).

**Pruebas manuales** (lista de comprobación en el README): uso completo con teclado, revisión visual a 320 px sin desplazamiento horizontal, vista previa de impresión del certificado, textos en español y revisión de que los datos son ficticios (3.4, 7.4, 8.1, 9.1, 10.1, 11.1 a 11.3).

## Correctness Properties

*Una propiedad es una afirmación que debe cumplirse para todas las entradas válidas del sistema. Enlaza la especificación legible con la verificación automática.*

### Property 1: Validación de NIF por formato

*Para cualquier* cadena, `esNifValido` devuelve verdadero si y solo si, tras normalizarla, coincide con el formato DNI, NIE o CIF. Las cadenas generadas con un formato válido se aceptan y las que tienen longitud, prefijo o caracteres incorrectos se rechazan.

**Validates: Requirements 1.5, 2.6, 11.4**

### Property 2: Campos obligatorios y casillas

*Para cualquier* Entidad o Donante en el que falte un campo obligatorio (cadena vacía o solo espacios) o en el que la casilla obligatoria (`acogidaLey49` o `consentimientoRgpd`) sea falsa, la validación es inválida y el objeto de errores contiene exactamente los campos afectados.

**Validates: Requirements 1.4, 1.7, 2.5, 2.8**

### Property 3: Validación de email opcional

*Para cualquier* cadena, el email vacío es válido y un email no vacío es válido si y solo si tiene formato `local@dominio.tld`. Un Donante con email inválido no supera la validación.

**Validates: Requirements 2.7, 2.10**

### Property 4: Unicidad de NIF de Donante

*Para cualquier* lista de Donantes y cualquier Donante nuevo cuyo NIF normalizado coincida con el de uno existente, la validación es inválida con error en el campo NIF. Si el NIF no coincide con ninguno, no hay error por duplicado.

**Validates: Requirements 2.9**

### Property 5: Validación del importe

*Para cualquier* texto de importe, `eurosACentimos` devuelve un entero mayor que cero si el texto es un número positivo con como máximo dos decimales, y devuelve `null` si está vacío, no es numérico, es cero, negativo o tiene más de dos decimales. `validarDonacion` rechaza todos los casos con `null`.

**Validates: Requirements 4.7, 4.8**

### Property 6: Validación de la fecha de la Donación

*Para cualquier* fecha y cualquier fecha actual `hoyISO`, la validación acepta la fecha si es una fecha ISO real y no es posterior a `hoyISO`, y la rechaza si está vacía, no existe o es futura.

**Validates: Requirements 4.6**

### Property 7: Donante y forma de pago obligatorios

*Para cualquier* lista de Donantes y cualquier Donación, la validación es inválida con error en el campo correspondiente si `donanteId` no pertenece a la lista o si `formaPago` no es uno de los cuatro valores permitidos. Con ambos correctos no hay error en esos campos.

**Validates: Requirements 4.5, 4.9**

### Property 8: Formato de importes en euros

*Para cualquier* número entero positivo de céntimos, `centimosAEuros` produce un texto en español con coma decimal, exactamente dos decimales y el símbolo `€`, y `eurosACentimos` aplicado a la parte numérica del texto devuelve el valor original.

**Validates: Requirements 4.12, 8.4**

### Property 9: Formato de fechas día/mes/año

*Para cualquier* fecha ISO válida, `isoAFechaEs` produce `dd/mm/aaaa` y `fechaEsAIso` de ese resultado devuelve la fecha ISO original.

**Validates: Requirements 8.3**

### Property 10: Persistencia de ida y vuelta

*Para cualquier* Entidad válida y cualquier secuencia de Donantes y Donaciones válidos guardados mediante `almacen`, leer el almacén devuelve valores iguales a los guardados, incluso tras crear de nuevo el módulo sobre el mismo `localStorage` (recarga).

**Validates: Requirements 1.2, 1.3, 2.4, 4.4, 7.7**

### Property 11: Identificadores únicos y asociación

*Para cualquier* secuencia de altas de Donantes y Donaciones, todos los identificadores son distintos entre sí dentro de su colección, y cada Donación creada conserva el `donanteId` del Donante seleccionado.

**Validates: Requirements 2.4, 4.4**

### Property 12: Inicialización idempotente que respeta los datos

*Para cualquier* estado válido ya guardado, `inicializar()` no modifica los datos. Para un almacén vacío, `inicializar()` deja exactamente los Datos_Iniciales, y llamarla de nuevo no cambia el resultado.

**Validates: Requirements 7.1, 7.2, 7.3**

### Property 13: Recuperación ante datos corruptos

*Para cualquier* cadena que no sea JSON válido o que tenga una estructura distinta de la esperada en las claves de `localStorage`, `inicializar()` restaura los Datos_Iniciales e indica que hubo restauración para mostrar el aviso.

**Validates: Requirements 7.8**

### Property 14: Los listados reflejan todos los datos

*Para cualquier* lista de Donantes y Donaciones, el listado de Donantes, el selector de Donante y el listado de Donaciones contienen una entrada por cada elemento con sus datos visibles (nombre, NIF y domicilio; fecha, nombre del Donante, importe formateado y forma de pago), y el listado de Donaciones contiene exactamente un botón "Emitir certificado" por fila.

**Validates: Requirements 3.1, 4.3, 4.11, 5.1**

### Property 15: El certificado contiene todos los datos del artículo 24

*Para cualquier* Entidad completa con acogida, cualquier Donante y cualquier Donación asociada, `construir` produce un certificado que contiene: denominación, NIF y domicilio de la Entidad; nombre, NIF y domicilio del Donante; la mención del artículo 16 de la Ley 49/2002; la fecha y el importe formateados; la forma de pago; la mención de carácter irrevocable; la referencia al artículo 24 de la Ley 49/2002; y la fecha de emisión pasada como parámetro.

**Validates: Requirements 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10**

### Property 16: Bloqueo de emisión con Ficha_Entidad incompleta

*Para cualquier* Entidad con un campo obligatorio vacío, o con `acogidaLey49` falso, `puedeEmitirse` devuelve `ok: false` con un motivo en español. Con una Entidad completa y acogida devuelve `ok: true`.

**Validates: Requirements 5.15**
