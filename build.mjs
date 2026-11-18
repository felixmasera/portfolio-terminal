// Arma dist/ solo con lo que el sitio necesita. Lo que no está en esta lista no se publica
// (zips, README, package.json, node_modules, etc.).
import { cpSync, rmSync, mkdirSync } from "node:fs";

const INCLUDE = ["index.html", "terminal", "cuarto", "css", "js", "assets", "og-image.png", "og-cuarto.png", "robots.txt", "sitemap.xml"];

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const path of INCLUDE) cpSync(path, `dist/${path}`, { recursive: true });
console.log(`dist/ listo: ${INCLUDE.join(", ")}`);
