# Portfolio — automatización para ingeniería

Sitio estático en español construido con Astro. Las dos aplicaciones son propuestas conceptuales, no casos de éxito publicados.

## Desarrollo y compilación

Con Node.js 24:

```sh
npm install
npm run dev
npm run build
npm test
npm run preview
```

La compilación genera el sitio en `dist/`. La prueba compila una copia temporal, modifica ambos archivos Markdown y comprueba que los cambios aparecen en el HTML generado; no modifica el contenido original.

## Contenido

- `src/content/cases/`: una aplicación por archivo Markdown. El cuerpo es la descripción; los campos del frontmatter definen orden, títulos, categoría, etiquetas y variante visual.
- `src/content.config.ts`: colección nativa de Astro y esquema de validación tipado.
- `src/pages/index.astro`: página principal que consulta y renderiza la colección.
- `public/styles.css`: estilos del sitio.

Para agregar una aplicación, cree un Markdown con los mismos campos que los ejemplos, un `order` único y una variante `visual` permitida (`one` o `two`). Revise que las propuestas se presenten con precisión.

## Antes de publicar

- Sustituya «Canal de contacto por confirmar» en `src/pages/index.astro` solo por un canal real y autorizado. No hay formulario ni enlace de correo configurados.
- Revise los textos y confirme el alcance de las aplicaciones con el propietario del sitio.

## Vercel

Importe el repositorio en Vercel y seleccione el framework **Astro**. El comando de compilación es `npm run build` y el directorio de salida es `dist`; no se requieren variables de entorno ni adaptador de servidor para el sitio estático. Use una versión de Node compatible con Astro (se ha verificado con Node 24). No se ha desplegado automáticamente.
