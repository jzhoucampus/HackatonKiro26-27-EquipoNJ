# Guion de Presentación (Pitch de 3 Minutos) — Equipo NJ

**Proyecto:** Gestión de Donaciones y Certificados Fiscales (Ley 49/2002)  
**Entidad de demostración:** Fundación Puente Solidario Aragón (NIF G00000000, Zaragoza)  
**Duración total:** 3:00 minutos (repartido entre Persona B y Persona A)

---

## Bloque 1: Propósito, Impacto Social y Problema Real (0:00 – 0:45) — Persona B

> *"Buenos días. Imaginad una entidad como la **Fundación Puente Solidario Aragón**, aquí en Zaragoza: una ONG que destina el 91 % de cada euro a inclusión social —desde kits escolares por 25 € hasta itinerarios de empleo por 150 €—.*
>
> *Cuando un donante colabora con ellos, tiene derecho a desgravarse esa aportación gracias a la **Ley 49/2002**. Sin embargo, las ONG pequeñas pierden horas emitiendo certificados fiscales a mano en Word o Excel, y un simple error en el NIF, en la fecha o al omitir el carácter irrevocable invalida la deducción en la Renta del donante.*
>
> *Por eso hemos desarrollado una aplicación web gratuita, accesible y sin barreras técnicas que conecta la transparencia social de la fundación con la emisión automática de certificados fiscales oficiales y el cumplimiento estricto del RGPD."*

---

## Bloque 2: Accesibilidad, Diseño Responsive y Protección de Datos (0:45 – 1:15) — Persona B

> *"Como esta herramienta está pensada para personal y voluntariado del tercer sector —y también para que cualquier donante pueda consultarla desde su móvil—, hemos diseñado la interfaz bajo tres pilares técnicos:*
> 1. ***Accesibilidad WCAG 2.1 nivel AA:** contraste elevado, navegación completa por teclado con foco visible y etiquetas semánticas claras.*
> 2. ***Diseño Mobile-First desde 320 píxeles:** funciona sin scroll horizontal ni recortes en cualquier teléfono móvil.*
> 3. ***Privacidad desde el diseño (RGPD):** trabajamos con datos 100 % ficticios, consentimiento explícito desmarcado por defecto y textos legales integrados."*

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
1. **Mostrar la ficha de la entidad y transparencia (0:10):** Enseñar los datos de *Fundación Puente Solidario Aragón* acogida a la Ley 49/2002 y los indicadores principales (KPIs).
2. **Alta rápida de donante y donación (0:20):** Registrar una aportación económica mostrando la validación de NIF, el consentimiento RGPD y el cálculo automático de impacto social.
3. **Generación de Certificado Oficial (0:20):** Emitir el certificado fiscal (individual o anual agrupado), pulsar **Imprimir / Descargar PDF** y mostrar la vista limpia en A4 con el NIF, la fecha, el carácter irrevocable y el destino a fines de interés general.
4. **Cierre (0:10):** *"Con Kiro hemos pasado de una necesidad real del tercer sector a una aplicación completa, accesible y legalmente rigurosa en tiempo récord. Muchas gracias."*
