# Portfolio — cuarto de los 90

Un cuarto retro con una ciudad futurista en la ventana. Al tocar la consola, se prende, la cámara se acerca al tele y adentro aparece el portfolio.

## Qué se puede tocar
| Objeto | Qué hace |
|---|---|
| PlayStation | Prende la consola y hace zoom al tele (perfil, proyectos, habilidades, contacto) |
| Caja de pizza | Abre Contacto con "Pedí tu automatización" |
| Game Boy | CV en miniatura (flechas para pasar páginas, A abre el CV) |
| Cómic del piso | Un caso de estudio contado como historieta |
| Máquina arcade | Jueguito de 30 s con récord y mensaje para el próximo |
| Compu vieja | Monstruito, un agente de chat que responde sobre vos |
| ↑↑↓↓←→←→ B A | Prende la consola gris y abre la sección secreta (en celular: tocar 5 veces la consola gris del piso) |

La ventana cambia según la hora (día, atardecer o noche) y muestra **el clima real de tu ciudad** (lluvia, tormenta con relámpagos, llovizna, nublado, niebla o nieve) usando Open-Meteo. El sonido de lluvia solo suena cuando llueve. La ciudad se cambia en `clima` dentro de `data.js`.
Para probar: `?hora=13` o `?clima=tormenta` (también `lluvia`, `llovizna`, `nublado`, `niebla`, `nieve`, `despejado`).

Al entrar aparece una pantalla **PRESS START**: los navegadores no dejan reproducir sonido hasta el primer click o tecla, y esa pantalla hace que el cuarto aparezca ya con sonido. Se puede sacar con `pantallaInicio: false` en `data.js`.

**El nene** son sprites apilados sobre el fondo (`assets/fondo_sin_nene.webp` + `assets/sprites/*.webp`, todos de 1280×720; a los sprites se les dejó transparente el pedazo de fondo que traían alrededor del nene, para que no se note el recorte). Lee y pasa la página cada 5 a 8 s; al tocar la Play se sorprende, agarra el control y juega mientras la cámara entra al tele. Todo eso lo anima GSAP (`js/vendor/gsap.min.js`) en `js/main.js`. El zoom se ve siempre, aunque el sistema tenga las animaciones desactivadas. La luz de la tele sale de la pantalla y se derrama por el cuarto (`#tv-light`). Ahora está apagado con `nene: false` en `data.js` (cuarto vacío, no se descargan los sprites); con `true` vuelve.

## Editar tu contenido
Todo está en **`js/data.js`**: datos, proyectos, habilidades, contacto, texto de la pizza, viñetas de la historieta, proyectos secretos y saludo de Monstruito.
Las fotos de proyectos, el avatar y el CV van en `assets/`; después poné su ruta en `data.js`.

Si cambiás CSS o JS y publicás de nuevo, subí el número `?v=5` en `index.html` para que los visitantes no vean la versión vieja guardada en su navegador.

## Verlo en tu compu
```bash
python -m http.server 5173
```
Después abrí http://localhost:5173. Sin servidor, Monstruito responde con lo que está en `data.js` (modo offline) y el récord del arcade se guarda solo en tu navegador.

## Publicarlo con IA y récords online (Netlify)
1. Subí la carpeta a un repo de GitHub y conectalo en Netlify (**Add new site → Import from Git**).
   Netlify Drop (arrastrar la carpeta) **no** sirve para esta parte, porque no instala las funciones.
2. En Netlify: **Site configuration → Environment variables** → agregá `ANTHROPIC_API_KEY` con tu clave de https://console.anthropic.com
3. Deploy. Listo:
   - `/api/chat` → Monstruito responde con IA (Claude). Se configura en `netlify/functions/chat.mjs`.
   - `/api/scores` → récord del arcade compartido entre todos (Netlify Blobs, no hay que configurar nada).

Costo del chat: cada pregunta usa Claude Haiku 5.5 (el modelo más económico) con respuestas cortas. El modelo se cambia en `model` dentro de `chat.mjs`.

## Publicar cambios
El sitio se publica desde `dist/`, que arma `build.mjs` solo con `index.html`, `css`, `js`, `assets`, `og-image.png`, `robots.txt` y `sitemap.xml`
(así no se publican zips, el README ni archivos internos).
```bash
node build.mjs
npx netlify-cli deploy --prod --no-build --dir dist --functions netlify/functions
```
Si conectás el repo a Netlify, `netlify.toml` ya corre `node build.mjs` solo.

## Rendimiento
- Imágenes y sprites en WebP (de 2,26 MB a 369 KB).
- La lluvia (audio) se descarga solo si llueve; las fuentes del cómic, al abrirlo; las fotos de proyectos, al dar vuelta la tarjeta.
- Con el tele abierto se pausan las animaciones del cuarto.
- Caché: GSAP 1 año; `assets/` 1 día + actualización en segundo plano; HTML/CSS/JS siempre revalidan.

## Límite del chat con IA
En `netlify/functions/chat.mjs`: 10 preguntas a la IA por visitante por día y 300 en total por día
(`LIMITE_POR_VISITANTE` y `LIMITE_TOTAL_DIA`). Al llegar al límite, Monstruito responde con los datos de `data.js`.
Los contadores se guardan en Netlify Blobs (`chat-limites`) con la IP cifrada.

## Contacto rápido y servicios
- Botón fijo abajo a la derecha (✉) y "Hablemos" en **VER SERVICIOS** (también en `/#servicios`) abren un formulario de contacto.
  Va por **Netlify Forms**: el mensaje llega al mail que configures en Netlify (Forms → notificaciones) y tu dirección no aparece en la página.
  Requiere tener activada la detección de formularios del sitio en Netlify.
- Vista previa al compartir el link: `og-image.png` (1200×630) y las etiquetas `og:`/`twitter:` del `<head>`.



## Dos versiones
- **Portada (`/`)**: el portfolio como sesión de terminal (zsh): archivos (`ls`, `cd`, `cat`), `./contacto.sh`, demos y secretos. Archivos: `index.html` y `terminal/`.
- **Cuarto retro (`/cuarto/`)**: `cuarto/index.html`. Usa `css/`, `js/` y `assets/` de la raíz gracias a las reglas de `netlify.toml`.
- Las dos leen `js/data.js`; el inglés de la terminal está en `terminal/en.js`. El comando `cuarto` y el botón ">_ TERMINAL" las conectan.
- Imagen al compartir: `og-image.png` (terminal) y `og-cuarto.png` (cuarto).
- Para probar el cuarto en la compu hace falta `netlify dev` (el servidor de Python no aplica las reglas de `/cuarto/`).

Usa los mismos datos de `js/data.js`; el inglés está en `terminal/en.js`. El comando `cuarto` vuelve a esta versión retro.

