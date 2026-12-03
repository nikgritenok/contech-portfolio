# Portfolio — automatización para ingeniería

Sitio estático bilingüe (inglés y español) con Astro. Las aplicaciones son propuestas conceptuales, no casos de éxito publicados. El canal de contacto sigue pendiente de confirmación.

## Desarrollo

Se utiliza Node.js 24:

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

La compilación produce `dist/`. La base configurada es `/contech-portfolio/`; en desarrollo y preview abra esa ruta. Las páginas están en `/contech-portfolio/en/` y `/contech-portfolio/es/`.

## Idioma y privacidad

- Las URLs directas EN y ES siempre muestran el idioma de la URL; no consultan geolocalización y no redirigen por una preferencia anterior.
- El selector EN/ES guarda la elección explícita en `localStorage` como `portfolio-language`. Al visitar la raíz, esa elección tiene prioridad y evita consultar el servicio externo. Si el almacenamiento está bloqueado, los enlaces siguen funcionando pero la preferencia no se conserva.
- Solo en la raíz y sin elección guardada, el navegador solicita `https://ipapi.co/json/` y usa el campo `country_code`: ES para AR, BO, CL, CO, CR, CU, DO, EC, ES, GQ, GT, HN, MX, NI, PA, PE, PR, PY, SV, UY y VE; EN para los demás. La ubicación IP es aproximada y puede verse afectada por VPN o proveedores. No se usa GPS ni se solicita permiso de ubicación.
- **Privacidad:** el servicio externo recibe necesariamente la dirección IP del visitante (y puede registrar otros metadatos de conexión); la petición omite credenciales y `Referer`, pero eso no oculta la IP. Revise las condiciones y la política de privacidad de ipapi.co antes de publicar y valore el cumplimiento y el consentimiento exigidos. Si no se acepta este riesgo, retire la consulta y use selección manual.
- Si falla la red o el servicio, hay respuesta inválida, bloqueo, límite de solicitudes o transcurren 2,5 segundos, se usa EN. Sin JavaScript la raíz muestra enlaces manuales bilingües; las páginas directas siguen funcionando.

## Contenido

- `src/content/cases/en/` y `src/content/cases/es/`: Markdown de cada propuesta para cada idioma. El cuerpo es la descripción; frontmatter define orden, títulos, categoría, etiquetas y variante visual.
- `src/content.config.ts`: Content Collection de Astro y esquema de validación.
- `src/components/Portfolio.astro`: estructura y textos de interfaz de ambas versiones.
- `src/pages/index.astro`, `src/pages/[lang].astro` y `src/scripts/language.js`: selección y rutas.
- `public/styles.css`: estilos.

Añada la misma propuesta en ambas carpetas con `order` único y variante `visual` permitida (`one` o `two`). Las pruebas modifican los Markdown en una copia temporal y verifican la salida de ambos idiomas. Sustituya el marcador de contacto solamente por un canal real y autorizado.

## GitHub Pages

El workflow `.github/workflows/deploy.yml` ejecuta `npm ci`, pruebas y compilación con Node 24, sube `dist/` y despliega mediante GitHub Actions en cada push a `main` o ejecución manual. El repositorio debe tener Pages habilitado con **Source: GitHub Actions** y acceso compatible con su plan/visibilidad; este workflow no cambia la visibilidad ni habilita Pages. La base está fijada al nombre de proyecto `contech-portfolio`; si se publica en otra ruta, actualice `astro.config.mjs`. No se configura ningún dominio personalizado.
