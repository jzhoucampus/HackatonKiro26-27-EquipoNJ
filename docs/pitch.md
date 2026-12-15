# Guion de Presentación (Pitch de 3 Minutos) — Equipo NJ

**Proyecto:** Gestión de Donaciones y Certificados Fiscales (Ley 49/2002)  
**Entidad de demostración:** Fundación Puente Solidario Aragón (NIF G00000000, Zaragoza)  
**Duración total:** 3:00 minutos (repartido entre Persona B y Persona A)

---

## Bloque 1: Propósito, Impacto Social y Problema Real (0:00 – 0:45) — Persona B
> *"Buenos días. Imaginad la **Fundación Puente Solidario Aragón**: nació en Zaragoza en 2018 como una red vecinal de apoyo escolar y hoy está presente en las tres provincias de Aragón. Sus tres programas son **Mochilas con Futuro**, **Puente al Empleo** y **Despensa Vecinal de Proximidad**, y destina el 91 % de cada euro a acción social: 25 € financian un kit escolar y 150 € un mes de tutorización laboral.*
>
> *Cuando un donante colabora con ellos, puede desgravarse la aportación gracias a la **Ley 49/2002**. Sin embargo, las ONG pequeñas pierden horas emitiendo certificados a mano en Word o Excel, y un error en el NIF, en la fecha o al omitir el carácter irrevocable invalida la deducción en la Renta del donante.*
>
> *Por eso hemos desarrollado una aplicación web gratuita y accesible que conecta la transparencia de la fundación con la emisión automática de certificados fiscales y el cumplimiento del RGPD."*

---

## Bloque 2: Accesibilidad, Diseño Responsive y Protección de Datos (0:45 – 1:15) — Persona B
> *"Como la herramienta es para personal, voluntariado y donantes que la consultan desde el móvil, la hemos diseñado sobre tres pilares:*
> 1. ***Accesibilidad WCAG 2.1 nivel AA:** contraste elevado, navegación por teclado con foco visible, etiquetas claras y una barra de accesibilidad con alto contraste, texto grande, lectura fácil y lectura en voz alta.*
> 2. ***Diseño Mobile-First desde 320 píxeles:** sin scroll horizontal ni recortes en cualquier teléfono.*
> 3. ***Privacidad desde el diseño (RGPD):** datos 100 % ficticios, consentimiento desmarcado por defecto, NIF parcialmente ocultos y exportación de los datos de cada donante en JSON."*

---
## Bloque 3: Metodología Spec-Driven con Kiro (1:15 – 2:00) — Persona A

> *"Para construirla no hemos empezado escribiendo código a ciegas, sino siguiendo el flujo **Spec-Driven** de **Kiro**:*
> * *En `.kiro/steering/` definimos nuestras reglas permanentes de negocio, accesibilidad y formato.*
> * *En `.kiro/specs/` especificamos los requisitos, el diseño técnico y el plan de tareas paso a paso antes de generar la aplicación.*
> * *En `.kiro/hooks/` automatizamos comprobaciones para no romper las etiquetas de accesibilidad ni la hoja de estilos de impresión.*
> * *Y creamos una **Skill personalizada (`validador-ley49`)** que audita automáticamente que cada certificado cumple todos los requisitos legales del artículo 24 de la Ley 49/2002."*

---

## Bloque 4: Demostración en Vivo y Cierre (2:00 – 3:00) — Persona A
*(Acciones en pantalla mientras se narra)*
1. **La ONG y portada (0:10):** Mostrar `nosotros.html` con la historia, los programas y las barras de transparencia de la *Fundación Puente Solidario Aragón*, y los KPIs en vivo de la portada.
2. **Alta rápida de donante y donación (0:10):** Registrar una aportación con validación de NIF y consentimiento RGPD; en la portada, la calculadora de impacto muestra qué financia el importe y su desgravación.
3. **Certificado anual (0:15):** En Donaciones, emitir el certificado anual de un donante y señalar el sello circular, el código de verificación `PSA-…` y los datos del artículo 24 (NIF, fecha, carácter irrevocable).
4. **Descarga PDF (0:05):** Pulsar **Descargar PDF** y abrir el A4 generado.
5. **Lectura en voz alta (0:10):** Activar el botón de la barra de accesibilidad para que el navegador lea la pantalla.
6. **Simulador y Modelo 182 (0:05):** En `fiscalidad.html`, mostrar la deducción estimada por donante y exportar el CSV del Modelo 182.
7. **Cierre (0:05):** *"Con Kiro hemos pasado de una necesidad real del tercer sector a una aplicación completa, accesible y legalmente rigurosa. Muchas gracias."*