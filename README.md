# Portfolio

[![Live](https://img.shields.io/badge/live-agentediario.com-22d3ee?style=flat-square)](https://agentediario.com)
[![Netlify](https://img.shields.io/badge/hosting-Netlify-00c7b7?style=flat-square)](https://agentediario.com)

My personal portfolio, built as a terminal session. Visitors type commands like `neofetch`, `ls proyectos`, `cat servicios.txt` or `cv` to explore my work. It has Spanish and English versions, a few hidden secrets, and a contact form that never shows an email address on the page.

**Live:** [agentediario.com](https://agentediario.com)

![Screenshot of the portfolio](assets/screenshot.png)

## Features

- A real terminal interface: `ls`, `cd`, `cat`, `open`, Tab completion, command history, and helpful error messages.
- Quick-command buttons for mobile.
- Spanish and English (ES / EN switch).
- Contact through Netlify Forms (`./contacto.sh`), so no email is published on the site.
- A small AI assistant (`preguntar`) that answers questions about my work.
- Structured data and social previews for search engines and link sharing.

## Stack

Plain HTML, CSS and vanilla JavaScript, hosted on Netlify. The optional assistant is a Netlify Function that calls Claude. No frontend framework.

## Structure

| Path | What it is |
|---|---|
| `index.html` | Page shell. The first render is written in Spanish for search engines and for visitors without JavaScript. |
| `js/data.js` | All the content in Spanish. Edit this file to change the site. |
| `terminal/en.js` | English content. |
| `terminal/terminal.js` | Terminal logic, commands and secrets. |
| `terminal/terminal.css` | Terminal styles. |
| `assets/` | CVs (PDF) and the screenshot above. The CVs have no phone or email. |
| `cv/` | HTML sources used to generate the PDFs (`npm run cv`). |
| `build.mjs` | Builds `dist/` and adds a cache-busting `?v=` hash to CSS and JS. In the source files the query stays `?v=dev`. |
| `check.mjs` | Checks `dist/` before a deploy (missing files, emails, phone numbers, and a few content rules). If something fails, nothing is published. |
| `netlify/functions/chat.mjs` | The assistant behind the `preguntar` command. |
| `netlify.toml` | Headers, redirects and the build command. |

The old Netlify address, `felixmasera-portfolio.netlify.app`, redirects to the custom domain. The previous "90s room" version is kept in git under the `cuarto-retro` tag.

## Run it locally

```bash
python -m http.server 5173
```

Then open http://localhost:5173. Without Netlify, the assistant answers that it is asleep and the contact form does not send.

## Deploy

The live site is published from `dist/`, which `build.mjs` builds from the files listed in `INCLUDE`.

```bash
npm run check      # build and check, without publishing
npm run borrador   # publish a draft at borrador--felixmasera-portfolio.netlify.app
npm run deploy     # publish to production
```

All three commands build and run the checks first. The API key for the assistant lives only in Netlify environment variables, never in this repository. `.env` files are gitignored.

If you change a CV, run `npm run cv` first to regenerate the PDFs.

## Author

Felix Masera, Mendoza, Argentina. [GitHub](https://github.com/felixmasera) · [LinkedIn](https://www.linkedin.com/in/felix-masera-5a8928152) · [Newsletter](https://agentediario.beehiiv.com)
