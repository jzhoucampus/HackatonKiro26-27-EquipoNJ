# Requirements Document

## Introduction

Aplicación web para que una ONG gestione donaciones económicas y emita certificados de donación válidos a efectos de la deducción en el IRPF, conforme al artículo 24 de la Ley 49/2002. Se construye en `src/` con HTML5, CSS3 y JavaScript puro, persiste en `localStorage` y cumple las reglas de `.kiro/steering/reglas-proyecto.md` (idioma español, WCAG 2.1 AA, diseño responsive desde 320 px, protección de datos y datos ficticios).

Este documento cubre el núcleo obligatorio del reto: ficha de la entidad, donantes, donaciones, certificado individual imprimible, pie de página legal y datos iniciales ficticios. Las mejoras y el desafío quedan fuera de alcance.

## Glossary

- **Aplicación**: la aplicación web de gestión de donaciones que se construye en `src/`.
- **Entidad**: la ONG que usa la Aplicación y emite los certificados.
- **Ficha_Entidad**: registro único con denominación social, NIF, domicilio fiscal y declaración de acogida a la Ley 49/2002 de la Entidad.
- **Donante**: persona física o jurídica que realiza donaciones a la Entidad.
- **Donación**: aportación económica en dinero de un Donante a la Entidad, con fecha, importe en euros y forma de pago.
- **Forma_de_Pago**: uno de los valores Transferencia, Tarjeta, Bizum o Domiciliación.
- **Certificado**: documento imprimible asociado a una Donación con el contenido exigido por el artículo 24 de la Ley 49/2002.
- **Almacén_Local**: el `localStorage` del navegador usado para persistir los datos de la Aplicación.
- **Datos_Iniciales**: conjunto ficticio de 4 Donantes y 6 Donaciones, más una Ficha_Entidad ficticia, procedente de `data/`.
- **Consentimiento_RGPD**: casilla que indica que el Donante acepta el tratamiento de sus datos personales.
- **Pie_Legal**: elemento `<footer>` con enlaces a Aviso Legal y Política de Privacidad.
- **Texto_Legal**: texto orientativo de Aviso Legal o de Política de Privacidad.
- **Navegación**: menú principal de la Aplicación para acceder a cada vista.
- **Vista_Impresión**: representación del Certificado aplicando la hoja de estilos `@media print`.
- **NIF**: número de identificación fiscal ficticio (NIF, NIE o CIF).

## Requirements

### Requirement 1: Ficha de la entidad

**User Story:** Como responsable de la ONG, quiero mantener los datos fiscales de mi entidad, para que aparezcan correctamente en los certificados.

#### Acceptance Criteria

1. THE Aplicación SHALL mostrar un formulario de edición de la Ficha_Entidad con los campos denominación social, NIF, domicilio fiscal y declaración de acogida al régimen fiscal de la Ley 49/2002.
2. WHEN el usuario guarda la Ficha_Entidad con todos los campos obligatorios válidos, THE Aplicación SHALL persistir la Ficha_Entidad en el Almacén_Local y mostrar un mensaje de confirmación en español.
3. WHEN el usuario abre la vista de la Ficha_Entidad, THE Aplicación SHALL mostrar los valores guardados de la Ficha_Entidad en el formulario.
4. IF el usuario guarda la Ficha_Entidad con la denominación social, el NIF o el domicilio fiscal vacíos, THEN THE Aplicación SHALL rechazar el guardado y mostrar un mensaje de error en español junto al campo afectado.
5. IF el usuario guarda la Ficha_Entidad con un NIF que no cumple el formato de NIF, NIE o CIF, THEN THE Aplicación SHALL rechazar el guardado y mostrar un mensaje de error en español junto al campo NIF.
6. THE Aplicación SHALL presentar la declaración de acogida a la Ley 49/2002 como una casilla de verificación con su etiqueta asociada.
7. IF el usuario guarda la Ficha_Entidad con la declaración de acogida a la Ley 49/2002 sin marcar, THEN THE Aplicación SHALL rechazar el guardado y mostrar un mensaje de error en español junto a la casilla.

### Requirement 2: Alta de donantes

**User Story:** Como responsable de la ONG, quiero dar de alta a los donantes con sus datos fiscales, para poder asociarles donaciones y certificados.

#### Acceptance Criteria

1. THE Aplicación SHALL mostrar un formulario de alta de Donante con los campos nombre y apellidos o razón social, NIF, domicilio fiscal, email opcional y Consentimiento_RGPD.
2. THE Aplicación SHALL mostrar la casilla Consentimiento_RGPD desmarcada por defecto en cada apertura del formulario de alta de Donante.
3. THE Aplicación SHALL mostrar junto al formulario de alta de Donante la información básica de protección de datos con un enlace a la Política de Privacidad.
4. WHEN el usuario envía el formulario de alta con los campos obligatorios válidos y el Consentimiento_RGPD marcado, THE Aplicación SHALL crear el Donante con un identificador único, persistirlo en el Almacén_Local y mostrar un mensaje de confirmación en español.
5. IF el usuario envía el formulario de alta con el nombre o razón social, el NIF o el domicilio fiscal vacíos, THEN THE Aplicación SHALL rechazar el alta y mostrar un mensaje de error en español junto a cada campo afectado.
6. IF el usuario envía el formulario de alta con un NIF que no cumple el formato de NIF, NIE o CIF, THEN THE Aplicación SHALL rechazar el alta y mostrar un mensaje de error en español junto al campo NIF.
7. IF el usuario envía el formulario de alta con un email informado que no tiene formato válido, THEN THE Aplicación SHALL rechazar el alta y mostrar un mensaje de error en español junto al campo email.
8. IF el usuario envía el formulario de alta con el Consentimiento_RGPD sin marcar, THEN THE Aplicación SHALL rechazar el alta y mostrar un mensaje de error en español junto a la casilla.
9. IF el usuario envía el formulario de alta con un NIF igual al de un Donante ya existente, THEN THE Aplicación SHALL rechazar el alta y mostrar un mensaje de error en español junto al campo NIF.
10. THE Aplicación SHALL aceptar el campo email vacío como válido.

### Requirement 3: Listado de donantes

**User Story:** Como responsable de la ONG, quiero ver el listado de donantes, para localizar sus datos rápidamente.

#### Acceptance Criteria

1. THE Aplicación SHALL mostrar un listado de todos los Donantes persistidos con su nombre o razón social, NIF y domicilio fiscal.
2. WHEN el usuario crea un Donante, THE Aplicación SHALL incluir el nuevo Donante en el listado sin recargar la página.
3. IF no existe ningún Donante persistido, THEN THE Aplicación SHALL mostrar en el listado un mensaje en español que indique que no hay donantes registrados.
4. THE Aplicación SHALL mostrar el listado de Donantes de forma legible entre 320 px de ancho y escritorio sin desplazamiento horizontal de la página.

### Requirement 4: Registro de donaciones

**User Story:** Como responsable de la ONG, quiero registrar las donaciones en dinero recibidas, para llevar el control de las aportaciones y poder certificarlas.

#### Acceptance Criteria

1. THE Aplicación SHALL mostrar un formulario de registro de Donación con los campos selector de Donante, fecha, importe en euros y Forma_de_Pago.
2. THE Aplicación SHALL ofrecer en el selector de Forma_de_Pago exactamente los valores Transferencia, Tarjeta, Bizum y Domiciliación.
3. THE Aplicación SHALL ofrecer en el selector de Donante todos los Donantes persistidos, identificados por nombre o razón social y NIF.
4. WHEN el usuario envía el formulario con todos los campos válidos, THE Aplicación SHALL crear la Donación con un identificador único asociada al Donante seleccionado, persistirla en el Almacén_Local y mostrar un mensaje de confirmación en español.
5. IF el usuario envía el formulario sin seleccionar Donante, THEN THE Aplicación SHALL rechazar el registro y mostrar un mensaje de error en español junto al selector de Donante.
6. IF el usuario envía el formulario con la fecha vacía o con una fecha posterior a la fecha actual, THEN THE Aplicación SHALL rechazar el registro y mostrar un mensaje de error en español junto al campo fecha.
7. IF el usuario envía el formulario con un importe vacío, no numérico, igual a cero o negativo, THEN THE Aplicación SHALL rechazar el registro y mostrar un mensaje de error en español junto al campo importe.
8. IF el usuario envía el formulario con un importe con más de dos decimales, THEN THE Aplicación SHALL rechazar el registro y mostrar un mensaje de error en español junto al campo importe.
9. IF el usuario envía el formulario sin seleccionar Forma_de_Pago, THEN THE Aplicación SHALL rechazar el registro y mostrar un mensaje de error en español junto al selector de Forma_de_Pago.
10. IF no existe ningún Donante persistido, THEN THE Aplicación SHALL indicar en español que debe darse de alta un Donante antes de registrar una Donación.
11. THE Aplicación SHALL mostrar un listado de todas las Donaciones con fecha, nombre o razón social del Donante, importe en euros con formato español y Forma_de_Pago.
12. THE Aplicación SHALL mostrar los importes en euros con el símbolo € y dos decimales.

### Requirement 5: Certificado individual de donación

**User Story:** Como donante, quiero recibir un certificado imprimible de mi donación, para deducirla en mi declaración del IRPF.

#### Acceptance Criteria

1. THE Aplicación SHALL mostrar en cada fila del listado de Donaciones un botón "Emitir certificado".
2. WHEN el usuario activa el botón "Emitir certificado" de una Donación, THE Aplicación SHALL abrir la vista del Certificado de esa Donación.
3. THE Certificado SHALL incluir la denominación social, el NIF y el domicilio fiscal de la Entidad.
4. THE Certificado SHALL incluir el nombre o razón social, el NIF y el domicilio fiscal del Donante.
5. THE Certificado SHALL incluir la mención expresa de que la Entidad está incluida entre las entidades reguladas en el artículo 16 de la Ley 49/2002 beneficiarias del mecenazgo.
6. THE Certificado SHALL incluir la fecha de la Donación y el importe de la Donación en dinero en euros.
7. THE Certificado SHALL incluir la mención expresa de que la donación tiene carácter irrevocable.
8. THE Certificado SHALL incluir la fecha de emisión del Certificado.
9. THE Certificado SHALL incluir la Forma_de_Pago de la Donación.
10. THE Certificado SHALL incluir una referencia a la Ley 49/2002 y a su artículo 24 como base del certificado.
11. WHEN el usuario activa la acción de imprimir en la vista del Certificado, THE Aplicación SHALL invocar el diálogo de impresión del navegador.
12. WHILE la Vista_Impresión está activa, THE Aplicación SHALL ocultar la Navegación, los botones y los controles interactivos y mostrar únicamente el contenido del Certificado.
13. WHILE la Vista_Impresión está activa, THE Aplicación SHALL mostrar el texto del Certificado en color oscuro sobre fondo blanco.
14. IF el usuario abre la vista del Certificado con un identificador de Donación inexistente, THEN THE Aplicación SHALL mostrar un mensaje de error en español y un enlace para volver al listado de Donaciones.
15. IF la Ficha_Entidad no está completa o no declara la acogida a la Ley 49/2002, THEN THE Aplicación SHALL impedir la emisión del Certificado y mostrar un mensaje en español con un enlace a la Ficha_Entidad.

### Requirement 6: Pie de página legal

**User Story:** Como usuario, quiero acceder a los textos legales desde cualquier pantalla, para conocer cómo se tratan mis datos.

#### Acceptance Criteria

1. THE Aplicación SHALL incluir el Pie_Legal en todas las vistas, incluida la vista del Certificado.
2. THE Pie_Legal SHALL contener un enlace a Aviso Legal y un enlace a Política de Privacidad.
3. WHEN el usuario activa el enlace a Aviso Legal, THE Aplicación SHALL mostrar el Texto_Legal de Aviso Legal en español.
4. WHEN el usuario activa el enlace a Política de Privacidad, THE Aplicación SHALL mostrar el Texto_Legal de Política de Privacidad en español.
5. THE Aplicación SHALL indicar en cada Texto_Legal que su contenido es orientativo.
6. WHILE la Vista_Impresión está activa, THE Aplicación SHALL ocultar el Pie_Legal.

### Requirement 7: Datos iniciales y persistencia

**User Story:** Como responsable de la ONG, quiero que la aplicación arranque con datos de ejemplo y conserve lo que introduzco, para probarla de inmediato sin perder información.

#### Acceptance Criteria

1. WHEN la Aplicación se carga y el Almacén_Local no contiene datos de Donantes ni de Donaciones, THE Aplicación SHALL inicializar el Almacén_Local con 4 Donantes y 6 Donaciones procedentes de los Datos_Iniciales.
2. WHEN la Aplicación se carga y el Almacén_Local no contiene Ficha_Entidad, THE Aplicación SHALL inicializar el Almacén_Local con la Ficha_Entidad ficticia de los Datos_Iniciales.
3. WHEN la Aplicación se carga y el Almacén_Local ya contiene datos, THE Aplicación SHALL conservar los datos existentes sin sobrescribirlos con los Datos_Iniciales.
4. THE Datos_Iniciales SHALL usar únicamente nombres, NIF y domicilios ficticios, sin datos de personas reales.
5. THE Datos_Iniciales SHALL asociar cada una de las 6 Donaciones a uno de los 4 Donantes y cubrir las cuatro Forma_de_Pago.
6. THE Datos_Iniciales SHALL incluir Donantes con el Consentimiento_RGPD marcado.
7. WHEN el usuario recarga la página, THE Aplicación SHALL mostrar los mismos datos que había antes de recargar.
8. IF el contenido del Almacén_Local no puede leerse como datos válidos, THEN THE Aplicación SHALL mostrar un mensaje de error en español y restaurar los Datos_Iniciales.
9. IF el Almacén_Local no está disponible o rechaza la escritura, THEN THE Aplicación SHALL mostrar un mensaje de error en español y conservar en pantalla los datos introducidos por el usuario.

### Requirement 8: Idioma y mensajes

**User Story:** Como usuario hispanohablante, quiero que toda la aplicación esté en español, para entenderla sin dificultad.

#### Acceptance Criteria

1. THE Aplicación SHALL mostrar toda la interfaz, los mensajes de error, los avisos y las confirmaciones en español.
2. THE Aplicación SHALL declarar `lang="es"` en el elemento `<html>` de cada página.
3. THE Aplicación SHALL mostrar las fechas con formato día/mes/año.
4. THE Aplicación SHALL mostrar los importes con coma como separador decimal.

### Requirement 9: Accesibilidad

**User Story:** Como usuario con necesidades de accesibilidad, quiero usar la aplicación con teclado y lector de pantalla, para gestionar donaciones de forma autónoma.

#### Acceptance Criteria

1. THE Aplicación SHALL permitir completar todas las funciones mediante el teclado, sin requerir ratón.
2. WHEN un elemento interactivo recibe el foco por teclado, THE Aplicación SHALL mostrar un indicador de foco visible mediante `:focus-visible`.
3. THE Aplicación SHALL usar una relación de contraste de al menos 4,5:1 entre texto normal y fondo.
4. THE Aplicación SHALL asociar un elemento `<label>` a cada campo `<input>`, `<select>` y `<textarea>`.
5. THE Aplicación SHALL incluir un atributo `alt` en cada imagen.
6. THE Aplicación SHALL estructurar cada página con los elementos `<header>`, `<main>` y `<footer>` y un único `<h1>`.
7. WHEN la validación de un formulario falla, THE Aplicación SHALL asociar cada mensaje de error con su campo mediante `aria-describedby` y mover el foco al primer campo con error.
8. WHEN la Aplicación muestra un mensaje de confirmación o error de operación, THE Aplicación SHALL anunciarlo a las tecnologías de apoyo mediante una región `aria-live`.
9. THE Aplicación SHALL ofrecer un enlace "Saltar al contenido" como primer elemento enfocable de cada página.
10. THE Aplicación SHALL marcar con `aria-current="page"` el enlace de la Navegación correspondiente a la vista actual.

### Requirement 10: Diseño responsive

**User Story:** Como usuario de móvil, quiero usar la aplicación en una pantalla pequeña, para registrar donaciones fuera de la oficina.

#### Acceptance Criteria

1. THE Aplicación SHALL mostrarse sin desplazamiento horizontal de la página desde 320 px de ancho hasta escritorio.
2. THE Aplicación SHALL dar a cada botón y control interactivo un área táctil de al menos 44 px por 44 px.
3. THE Aplicación SHALL declarar el viewport con `width=device-width, initial-scale=1`.
4. WHILE el ancho de pantalla es inferior a 600 px, THE Aplicación SHALL presentar los formularios en una sola columna y los listados en un formato sin desplazamiento horizontal de la página.

### Requirement 11: Datos sintéticos y tecnología

**User Story:** Como organizador del proyecto, quiero que la aplicación use datos ficticios y un stack ligero, para cumplir las reglas del proyecto.

#### Acceptance Criteria

1. THE Aplicación SHALL implementarse con HTML5, CSS3 y JavaScript puro, sin frameworks ni librerías de interfaz.
2. THE Aplicación SHALL alojar todo su código fuente dentro de `src/`.
3. THE Aplicación SHALL funcionar abriéndola en un navegador moderno sin necesidad de servidor de aplicaciones ni de conexión a Internet.
4. THE Datos_Iniciales SHALL usar NIF con formato válido pero ficticio y nombres inventados que no correspondan a personas reales.
5. THE Aplicación SHALL almacenar únicamente los datos necesarios para emitir el Certificado: nombre o razón social, NIF, domicilio fiscal, email opcional y Consentimiento_RGPD del Donante.
