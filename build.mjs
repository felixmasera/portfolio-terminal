// Arma dist/ solo con lo que el sitio necesita. Lo que no está en esta lista no se publica
// (zips, README, package.json, node_modules, etc.).
// También pone solo la versión (?v=) de cada CSS y JS: es un pedacito del hash del archivo, así que
// cambia sola cuando el archivo cambia y nadie ve una versión vieja. No hace falta tocarla a mano.
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";

const INCLUDE = ["index.html", "404.html", "terminal", "js", "assets", "og-image.png",
  "favicon.svg", "favicon.ico", "apple-touch-icon.png", "robots.txt", "sitemap.xml"];

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const path of INCLUDE) cpSync(path, `dist/${path}`, { recursive: true });

const hash = (ruta) => createHash("sha256").update(readFileSync(`dist${ruta}`)).digest("hex").slice(0, 8);
for (const pagina of ["index.html", "404.html"]) {
  const archivo = `dist/${pagina}`;
  const html = readFileSync(archivo, "utf8").replace(/(["'])(\/[^"'?]+)\?v=[^"']*\1/g, (_, q, ruta) => `${q}${ruta}?v=${hash(ruta)}${q}`);
  writeFileSync(archivo, html);
}

// fecha del sitemap: la del último commit (o hoy, si no hay git)
let fecha = new Date().toISOString().slice(0, 10);
try { fecha = execSync("git log -1 --format=%cs", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim() || fecha; } catch {}
writeFileSync("dist/sitemap.xml", readFileSync("dist/sitemap.xml", "utf8").replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${fecha}</lastmod>`));

console.log(`dist/ listo: ${INCLUDE.join(", ")}`);
