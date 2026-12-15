---
name: validador-ley49
description: Audita certificados fiscales de donaciones según el artículo 24 de la Ley 49/2002, el cumplimiento RGPD y la accesibilidad WCAG 2.1 AA. Úsala al generar o revisar vistas de certificados y formularios.
---

# Validador Legal (Ley 49/2002) y Accesibilidad

Cuando el usuario pida revisar, generar o modificar certificados de donación o formularios de la ONG, verifica obligatoriamente estos puntos antes de dar la tarea por terminada:

## 1. Requisitos del Certificado Fiscal (Art. 24 Ley 49/2002)
- **Identificación de la entidad donataria:** Denominación social completa y NIF ficticio.
- **Identificación de la persona donante:** Nombre y apellidos o razón social y NIF/CIF ficticio.
- **Mención expresa de acogida:** Indicar textualmente que la entidad donataria se encuentra incluida entre las reguladas en el artículo 16 de la Ley 49/2002, de 23 de diciembre.
- **Datos de la donación:** Fecha exacta e importe exacto en euros (€).
- **Destino/objeto:** Mención al destino del objeto donado al cumplimiento de los fines de interés general de la entidad.
- **Carácter irrevocable:** Mención expresa e inequívoca al carácter **irrevocable** de la donación, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones.

## 2. Reglas de Impresión y Privacidad
- Vista limpia mediante `@media print` ocultando menús, botones de acción y pies de página web.
- Nunca utilizar NIF, correos ni nombres reales (solo datos sintéticos).
- Cualquier casilla de consentimiento RGPD en formularios debe iniciarse desmarcada (`checked="false"`).
