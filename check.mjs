// Revisa dist/ antes de publicar. Si algo falla, corta con error y no se publica.
// Uso: node check.mjs   (después de node build.mjs; npm run deploy hace las dos cosas)
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

const errores = [];
const mal = (m) => errores.push(m);
const archivos = (dir) => readdirSync(dir).flatMap(n => statSync(join(dir, n)).isDirectory() ? archivos(join(dir, n)) : [join(dir, n)]);
const todos = archivos("dist").map(p => p.replace(/\\/g, "/"));

// 1) todo lo que piden las páginas existe
for (const pagina of ["index.html", "404.html"]) {
  const html = readFileSync(`dist/${pagina}`, "utf8");
  for (const [, ruta] of html.matchAll(/(?:src|href)="(\/[^"?#]*)/g)) {
    if (ruta !== "/" && !existsSync(`dist${ruta}`)) mal(`${pagina} pide ${ruta} y no está en dist/`);
  }
  if (/\?v=dev/.test(html)) mal(`${pagina} todavía tiene ?v=dev (¿corriste node build.mjs?)`);
}
const index = readFileSync("dist/index.html", "utf8");
if (!/<form name="contacto"[^>]*data-netlify="true"/.test(index)) mal("falta el formulario oculto de Netlify (contacto)");

// 2) los archivos que nombra data.js existen
const sandbox = { window: {} };
vm.runInNewContext(readFileSync("dist/js/data.js", "utf8"), sandbox);
const D = sandbox.window.PORTFOLIO;
for (const ruta of JSON.stringify(D).match(/assets\/[^"]+/g) || []) if (!existsSync(`dist/${ruta}`)) mal(`data.js nombra ${ruta} y no existe`);
if (D.contacto.email) mal("data.js tiene un mail en contacto: el contacto va solo por el formulario");

// 3) nada privado ni nada que Felix pidió sacar (en lo publicado y en los HTML de los CV)
const PROHIBIDO = [
  [/[\w.+-]+@[\w-]+\.[a-z]{2,}/i, "un mail"],
  [/\+?54\s*9?\s*261|\b261[\s-]?\d{3}[\s-]?\d{4}\b|\b\d{4}[\s-]\d{4}\b/, "algo que parece un teléfono"],
  [/AI Engineer|Automation Engineer/i, "títulos de Engineer"],
  [/TypeScript|Next\.js/i, "TypeScript o Next.js"],
  [/Rapipago|Fintech|cajer[oa]/i, "trabajos de caja"],
  [/\bAFIP\b|\bTango\b|estudio contable/i, "enfoque contable (AFIP, Tango, estudio contable)"],
  [/USD\s?20/i, "precio por hora"],
  [/penny-3\.png/i, "penny-3.png"],
  [/felixmasera-portfolio\.netlify\.app/i, "la dirección vieja de Netlify (va agentediario.com)"],
  [/gumroad/i, "el link a Gumroad"],
  [/66[,.]7\s?%|\b7 (ediciones|issues)\b|140\+? posts/i, "métricas de Agente Diario"],
];
const textos = [...todos.filter(p => /\.(html|js|txt|xml|json|svg)$/.test(p)), "cv/cv-es.html", "cv/cv-en.html"];
for (const p of textos) {
  const t = readFileSync(p, "utf8").replace(/<!--[\s\S]*?-->/g, "");
  for (const [re, que] of PROHIBIDO) { const m = t.match(re); if (m) mal(`${p} tiene ${que}: "${m[0]}"`); }
}

// 4) los CV en PDF existen y tienen una sola página
for (const cv of [D.contacto.cv, D.contacto.cvEn].filter(Boolean)) {
  const pdf = readFileSync(`dist/${cv}`).toString("latin1");
  const paginas = (pdf.match(/\/Type\s*\/Page(?!s)/g) || []).length;
  if (paginas !== 1) mal(`${cv} tiene ${paginas} páginas (tiene que ser 1)`);
}

const kb = (p) => Math.round(statSync(p).size / 1024);
console.log(`dist/: ${todos.length} archivos · index.html ${kb("dist/index.html")} KB · terminal.js ${kb("dist/terminal/terminal.js")} KB · data.js ${kb("dist/js/data.js")} KB`);
if (errores.length) { console.error("✗ no publicar:\n  - " + errores.join("\n  - ")); process.exit(1); }
console.log("✓ todo en orden para publicar");
