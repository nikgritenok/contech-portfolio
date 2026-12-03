# Portfolio — automatización para ingeniería

Sitio estático en español, sin dependencias ni compilación. Los dos ejemplos de aplicación son conceptos, no casos de éxito.

## Vista local

```sh
cd /home/hermes/contech-portfolio-new
python3 -m http.server 8000
```

Abra http://localhost:8000. También puede abrir `index.html` directamente en un navegador.

## Antes de publicar

- Sustituya el texto «Canal de contacto por confirmar» en `index.html` por un canal real y autorizado. No hay formulario ni enlace de correo configurados.
- Revise los textos y confirme el alcance de las aplicaciones con el propietario del sitio.

## Vercel

Importe este directorio como proyecto en Vercel. Seleccione **Other** como framework si se solicita; no hacen falta comando de compilación ni variables de entorno. El directorio raíz contiene `index.html` y `styles.css`. No se ha desplegado automáticamente.
