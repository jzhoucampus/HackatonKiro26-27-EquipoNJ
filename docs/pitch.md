# Guion del Pitch (3 minutos)

## 1. El Problema y la Solución — Persona B (0:00 – 1:15)
- **Gancho (15s):** Muchas pequeñas ONG y fundaciones acogidas a la Ley 49/2002 siguen haciendo sus certificados de donación a mano en Word o Excel. Un solo error en el NIF o en la mención al carácter irrevocable de la donación puede invalidar la deducción fiscal del donante.
- **Solución (30s):** Hemos creado una herramienta web ligera, gratuita y sin barreras técnicas que permite a cualquier entidad configurar su ficha legal, dar de alta donantes cumpliendo el RGPD, registrar donaciones en segundos y emitir certificados individuales y anuales listos para imprimir o descargar en PDF conforme al artículo 24 de la Ley 49/2002.
- **Impacto, Accesibilidad y Privacidad (30s):** Al estar pensada para el tercer sector, hemos priorizado la accesibilidad WCAG 2.1 AA (navegación por teclado, alto contraste, etiquetas claras) y un diseño responsive desde 320px para que el personal o voluntariado pueda usarla incluso desde el móvil, garantizando además el cumplimiento RGPD desde el diseño.

## 2. Cómo lo construimos con Kiro + Demo en Vivo — Persona A (1:15 – 3:00)
- **Flujo Spec-Driven en Kiro (45s):** En lugar de lanzar prompts sueltos, estructuramos el proyecto con Kiro: primero definimos un archivo de `steering` con nuestras reglas obligatorias de accesibilidad, idioma y RGPD; después generamos una `spec` completa (`requirements`, `design` y `tasks`) para asegurar el núcleo obligatorio antes de pasar a las mejoras, y configuramos un `hook` para validar la accesibilidad al guardar código.
- **Demo rápida (1:00):**
  1. Mostrar la ficha de la entidad con su acogida a la Ley 49/2002.
  2. Registrar un nuevo donante (enseñando el checkbox RGPD sin marcar) y añadir una donación.
  3. Generar el certificado fiscal, mostrar la vista limpia de impresión / PDF y enseñar cómo se adapta en pantalla móvil (320px).
