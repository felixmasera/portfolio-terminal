// Genera los PDF del CV a partir de cv-es.html y cv-en.html usando Chrome (sin instalar nada).
// Uso:  node cv/generar.mjs
// Salida: assets/CV_Felix_Masera_ES.pdf y assets/CV_Felix_Masera_EN.pdf
import { spawn } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PUERTO = 9344;
const CVS = [["cv/cv-es.html", "assets/CV_Felix_Masera_ES.pdf"], ["cv/cv-en.html", "assets/CV_Felix_Masera_EN.pdf"]];
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PUERTO}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "cv-"))}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
try {
  let ws;
  for (let i = 0; i < 40 && !ws; i++) {
    try {
      const pagina = (await (await fetch(`http://127.0.0.1:${PUERTO}/json/list`)).json()).find(t => t.type === "page");
      if (pagina) ws = new WebSocket(pagina.webSocketDebuggerUrl);
    } catch { await sleep(250); }
  }
  await new Promise(r => ws.addEventListener("open", r));
  let id = 0; const espera = new Map();
  ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (espera.has(m.id)) { espera.get(m.id)(m); espera.delete(m.id); } });
  const send = (method, params = {}) => new Promise(r => { const i = ++id; espera.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

  await send("Page.enable");
  for (const [html, pdf] of CVS) {
    await send("Page.navigate", { url: pathToFileURL(resolve(html)).href });
    await sleep(2500); // que carguen las fuentes
    const r = await send("Page.printToPDF", { printBackground: true, preferCSSPageSize: true });
    writeFileSync(pdf, Buffer.from(r.result.data, "base64"));
    console.log("ok", pdf);
  }
  ws.close();
} finally {
  chrome.kill();
}
