---
inclusion: always
---

# Reglas obligatorias del proyecto

Estas reglas se aplican a todo el proyecto, sin excepciones.

## 1. Idioma

- Toda la interfaz, los mensajes (errores, avisos, confirmaciones) y los documentos están en **español**.

## 2. Stack técnico

- Stack ligero: **HTML5, CSS3 y JavaScript puro** (sin frameworks ni librerías de interfaz).
- Todo el código fuente vive dentro de `src/`.
- La persistencia usa `localStorage`, inicializado con los datos ficticios de `data/`.

## 3. Accesibilidad (WCAG 2.1 AA)

- Navegación completa por teclado, con `:focus-visible` claramente visible.
- Contraste mínimo de 4.5:1 en texto normal.
- Todos los `<input>` tienen su `<label>` asociado.
- Todas las imágenes llevan atributo `alt`.
- Jerarquía semántica: `<header>`, `<main>`, `<footer>` y un único `<h1>` por página.
- `<html lang="es">` en todas las páginas.

## 4. Diseño responsive

- Funciona desde 320 px hasta escritorio, sin scroll horizontal.
- Botones y controles interactivos con área táctil mínima de 44 px (44×44 px).

## 5. Protección de datos (RGPD / LOPDGDD / LSSI)

- Todas las páginas incluyen un `<footer>` con enlaces a **Aviso Legal** y **Política de Privacidad** (textos orientativos).
- Los formularios incluyen una casilla de consentimiento **desmarcada por defecto**.

## 6. Datos sintéticos

- Usar únicamente datos sintéticos ficticios.
- Prohibido usar NIF/DNI o nombres de personas reales.
