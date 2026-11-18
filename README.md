# Portfolio — terminal

El portfolio de Felix Masera es una sesión de terminal (zsh): arranca con `neofetch`, tiene archivos
(`sobre-mi.txt`, `servicios.txt`, `habilidades.txt`, `proyectos/`, `contacto.sh`, `cv.pdf`) y se recorre con
comandos de verdad (`ls`, `cd`, `cat`, `open`, `man felix`, `history`, Tab, ↑ ↓, Ctrl+L, Ctrl+C).
En el celular hay una barra de atajos abajo y todo se puede tocar.

Publicado en https://felixmasera-portfolio.netlify.app

## Archivos
| Archivo | Qué tiene |
|---|---|
| `index.html` | La página. El arranque en castellano está escrito ahí para Google y para quien no tenga JavaScript. |
| `terminal/terminal.js` | Comandos, archivos, errores, secretos y `./contacto.sh`. |
| `terminal/terminal.css` | Aspecto de la ventana de terminal. |
| `terminal/en.js` | Textos en inglés (`lang en`). Si agregás un proyecto, sumá su traducción acá. |
| `js/data.js` | **Tus datos**: presentación, proyectos, habilidades, contacto. Editá este archivo. |
| `assets/CV_Felix_Masera_ES.pdf` y `_EN.pdf` | Los CV que abre `cv` (según el idioma), sin teléfono ni mail. Se generan con `node cv/generar.mjs` desde `cv/cv-es.html` y `cv/cv-en.html`. |
| `og-image.png` | Imagen al compartir el link (1200×630). |
| `netlify/functions/chat.mjs` | Monstruito (`preguntar`): Claude Haiku con límite diario. |

## Cosas que hace
- **Contacto sin mostrar el mail**: `./contacto.sh` pregunta nombre, mail y mensaje y lo manda por Netlify Forms
  (formulario `contacto`), que avisa por mail. `diagnostico` hace 3 preguntas y arma el mensaje.
- **Errores que ayudan**: "¿quisiste decir…?", las preguntas en lenguaje natural van a Monstruito, alerta y ayuda
  tras 3 errores, código de salida en el prompt (`echo $?`) y `errores.log`.
- **Demos**: `demo` (agente revisor de comprobantes) y `demo extracto` (motor de extracción bancaria), simuladas.
- **Secretos con logros**: `sudo rm -rf /` (aprobación humana), `romper` (reintentos y alertas) y el código Konami
  (piloto automático). `pista` y el botón `???` ayudan a encontrarlos.
- **Extras**: `tema <color>`, `lang en`, `clima`.
- El orden de los proyectos en la terminal está en `ORDEN`, dentro de `terminal/terminal.js`.

## Verlo en tu compu
```bash
python -m http.server 5173
```
Después abrí http://localhost:5173. Sin Netlify, Monstruito responde "durmiendo" y el formulario no envía.

## Publicar cambios
El sitio se publica desde `dist/`, que arma `build.mjs` solo con lo que figura en `INCLUDE`.
```bash
node build.mjs
npx netlify-cli deploy --prod --no-build --dir dist --functions netlify/functions
```
Si cambiás CSS o JS, subí el número `?v=` en `index.html` para que los visitantes no vean la versión vieja.

## Límite del chat con IA
En `netlify/functions/chat.mjs`: 10 preguntas por visitante por día y 300 en total por día
(`LIMITE_POR_VISITANTE` y `LIMITE_TOTAL_DIA`). Contesta en el idioma en que le escriben.

## El cuarto retro (versión anterior)
La versión del cuarto de los 90 ya no está publicada. Quedó guardada:
- en git, con la marca `cuarto-retro` (`git checkout cuarto-retro` para verla), y
- como copia completa en la carpeta `../Portfolio cuarto retro (copia)` (ver `LEEME-COPIA.txt` adentro).
