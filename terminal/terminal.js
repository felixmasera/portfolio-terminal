/* Portfolio en terminal: una sesión de zsh con archivos, comandos de Linux, errores que ayudan y secretos.
   El contenido sale de window.PORTFOLIO (/js/data.js) y el inglés de window.PORTFOLIO_EN (/terminal/en.js). */
(() => {
  "use strict";
  const D = window.PORTFOLIO;
  const EN = window.PORTFOLIO_EN || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const leer = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const esTactil = matchMedia("(pointer: coarse)").matches;
  // si la persona pidió menos movimiento en su sistema: sin tipeo letra por letra ni salidas que aparecen de a poco
  const menosMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let idioma = leer("terminal-idioma") === "en" ? "en" : "es";
  const L = (es, en) => (idioma === "en" ? en : es);
  const SI = /^(s|si|sí|y|yes)$/i;

  const pantalla = $(".pantalla");
  const salida = $(".salida");
  const activa = $(".activa");
  const input = $("#cmd");
  const ps1El = $(".activa .ps1");

  /* ============================ SALIDA ============================ */
  function out(html, clase = "", tag = "p") {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    el.innerHTML = html;
    salida.appendChild(el);
    bajar();
    return el;
  }
  const txt = (s, clase = "") => out(esc(s), clase);
  const bajar = () => { pantalla.scrollTop = pantalla.scrollHeight; };
  // algo que se puede tocar y corre un comando
  const f = (texto, cmd, clase = "") => `<button type="button" class="f ${clase}" data-run="${esc(cmd)}">${esc(texto)}</button>`;

  /* ============================ CONTENIDO ============================ */
  const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const SERVICIOS = {
    es: [
      ["Automatizaciones con n8n", "Conecto Gmail, Google Sheets, Drive y tus sistemas para que la carga de datos, los reportes y los avisos se hagan solos."],
      ["Bots de WhatsApp y Telegram", "Responden consultas, sacan turnos, registran pedidos o gastos en Google Sheets y te avisan lo importante, a cualquier hora."],
      ["Agentes de IA con aprobación humana", "Agentes que leen documentos, buscan datos, deciden y te piden OK por Telegram antes de actuar, con registro en Sheets y alertas de errores."],
    ],
    en: [
      ["n8n automations", "I connect Gmail, Google Sheets, Drive and your systems so data entry, reports and alerts happen on their own."],
      ["WhatsApp and Telegram bots", "They answer questions, book appointments, log orders or expenses in Google Sheets and alert you about what matters, at any hour."],
      ["AI agents with human approval", "Agents that read documents, look up data, make decisions and ask for your OK on Telegram before acting, with logging in Sheets and error alerts."],
    ],
  };
  const ORDEN = ["Agente revisor de comprobantes", "Agente de reservas para una bodega", "Agente investigador multiagente",
    "Clasificador de mesa de ayuda con RAG", "Motor de extracción bancaria", "Triage de feedback NPS", "Triage de tickets de mantenimiento por WhatsApp", "Penny", "VinosAgrelo", "Flujo WhatsApp → Gmail", "Revisá tu publicación", "Bot de WhatsApp para peluquería", "Agente Diario", "TabSnooze"];
  const posicion = (p) => (ORDEN.indexOf(p.titulo) + 1 || ORDEN.length + 1);
  const PROYECTOS = [...D.proyectos].sort((a, b) => posicion(a) - posicion(b));
  const proyectoT = (p) => ({ ...p, ...((idioma === "en" && EN.proyectos && EN.proyectos[p.titulo]) || {}) });
  const nombreHab = (n) => (idioma === "en" ? (EN.habilidades || {})[n] || n : n);
  const nombreGrupo = (g) => (idioma === "en" ? (EN.grupos || {})[g] || g : g);
  // proyectos y habilidades que se pueden probar en vivo
  const EN_VIVO = {
    proyectos: { "Agente revisor de comprobantes": "demo", "Motor de extracción bancaria": "demo extracto" },
    habilidades: { "Manejo de errores y alertas": ["romper", "break"], "Aprobación humana": ["sudo rm -rf /", "sudo rm -rf /"] },
  };

  function verSobre() {
    const bio = idioma === "en" ? (EN.bio || D.bio) : D.bio;
    bio.forEach((p, i) => out(esc(p), i ? "" : "", "p").style.marginTop = i ? "10px" : "0");
  }
  function verExperiencia() {
    txt(L("# experiencia y formación", "# experience and education"), "dim");
    D.experiencia.forEach(orig => {
      const x = { ...orig, ...((idioma === "en" && (EN.experiencia || {})[orig.puesto]) || {}) };
      out(`<span class="acc b">${esc(x.puesto)}</span> <span class="dim">· ${esc(x.lugar)} · ${esc(x.periodo)}</span>`).style.marginTop = "10px";
      txt(x.detalle || "");
    });
  }
  // el CV como texto, con links y botones para bajar el PDF
  function verCv() {
    const C = { ...D.cv, ...((idioma === "en" && EN.cv) || {}) };
    const c = D.contacto;
    const corto = (u) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
    const link = (u) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(corto(u))}</a>`;
    const seccion = (t) => { out(`## ${esc(t)}`, "acc b").style.marginTop = "12px"; };
    out(`<span class="b">${esc(D.nombre.toUpperCase())}</span> — ${esc(C.titulo)}`, "acc");
    txt(`${L(D.disponibilidad || "", EN.disponibilidad || "")} · ${L("remoto", "remote")}`, "dim");
    out([location.origin, c.linkedin, c.github].filter(Boolean).map(link).join(" · "));
    seccion(L("perfil", "summary"));
    txt(idioma === "en" ? (EN.bio || D.bio)[0] : D.bio[0]);
    seccion(L("habilidades", "skills"));
    D.habilidades.forEach(g => out(`<span class="dim">${esc(nombreGrupo(g.grupo).toLowerCase())}</span><span>${esc(g.items.map(s => nombreHab(s.nombre)).join(" · "))}</span>`, "cvhab", "div"));
    out(`<span class="dim">${L("idiomas", "languages")}</span><span>${esc(C.idiomas)}</span>`, "cvhab", "div");
    seccion(L("proyectos", "projects"));
    PROYECTOS.forEach(orig => {
      const p = proyectoT(orig);
      out(`▸ <span class="b">${esc(p.titulo)}</span> — ${esc(p.resumen || "")}${p.codigo ? ` ${link(p.codigo)}` : ""}`);
    });
    seccion(L("experiencia", "experience"));
    C.trabajos.forEach(x => {
      out(`<span class="b">${esc(x.puesto)}</span> <span class="dim">· ${esc(x.lugar)} · ${esc(x.periodo)}</span>`);
      if (x.detalle) txt("  " + x.detalle, "dim");
    });
    seccion(L("formación", "education"));
    C.formacion.forEach(f => txt("· " + f));
    const descargas = [
      c.cv && `<button type="button" data-run="wget ~/cv.pdf">↓ ${L("descargar PDF", "download PDF (Spanish)")}</button>`,
      c.cvEn && `<button type="button" data-run="wget ~/cv-en.pdf">↓ ${L("PDF en inglés", "download PDF (English)")}</button>`,
    ].filter(Boolean);
    if (descargas.length) out(descargas.join(""), "acciones", "div").style.marginTop = "12px";
  }
  // nombre de commit corto y siempre igual para el mismo texto
  const hashCorto = (s) => { let h = 5381; for (const ch of s) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0; return h.toString(16).padStart(7, "0").slice(0, 7); };
  function descargar(url, nombre) {
    const a = document.createElement("a");
    a.href = url; a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
  }
  function verServicios() {
    SERVICIOS[idioma].forEach(([t, d]) => { out(esc(t), "", "h2"); txt(d); });
  }
  function verHabilidades() {
    D.habilidades.forEach(g => {
      out(`## ${esc(nombreGrupo(g.grupo))}`, "acc b").style.marginTop = "10px";
      g.items.forEach(s => {
        const n = Math.round(s.nivel / 10);
        const vivo = EN_VIVO.habilidades[s.nombre];
        out(`<span>${esc(nombreHab(s.nombre))}${vivo ? `<button type="button" class="probar" data-run="${esc(L(vivo[0], vivo[1]))}">▶ ${L("probar", "try it")}</button>` : ""}</span>
          <span class="barra-lv" aria-hidden="true">[${"█".repeat(n)}${"░".repeat(10 - n)}]</span><span class="dim">lv ${String(n).padStart(2, "0")}</span>`, "hab", "div");
      });
    });
  }
  function verProyecto(orig) {
    const p = proyectoT(orig);
    out(`# ${esc(p.titulo)}${p.anio ? ` <span class="dim">(${esc(p.anio)})</span>` : ""}`, "acc b", "h2");
    txt(p.resumen || "");
    out(esc(p.descripcion || ""), "").style.marginTop = "8px";
    if (p.tech && p.tech.length) txt(`stack: ${p.tech.join(" · ")}`, "dim");
    const vivo = EN_VIVO.proyectos[orig.titulo];
    const acciones = [
      vivo && `<button type="button" data-run="${esc(vivo)}">▶ ${L("probalo", "try it")}: ${esc(vivo)}</button>`,
      p.demo && `<a href="${esc(p.demo)}" target="_blank" rel="noopener">→ ${esc(p.demo.replace(/^https?:\/\//, ""))}</a>`,
      p.codigo && `<a href="${esc(p.codigo)}" target="_blank" rel="noopener">&lt;/&gt; ${/n8n\.io\/workflows/.test(p.codigo) ? L("template de n8n", "n8n template") : L("código", "code")}</a>`,
      ...(orig.links || []).map(k => `<a href="${esc(k.url)}" target="_blank" rel="noopener">→ ${esc(k.texto)}</a>`),
    ].filter(Boolean);
    if (acciones.length) out(acciones.join(""), "acciones", "div");
  }
  function verErrores() {
    if (!registro.length) return txt(L("(vacío) todavía no te equivocaste 👏", "(empty) no mistakes yet 👏"), "dim");
    txt(L("# todo se registra, como en mis agentes", "# everything gets logged, like in my agents"), "dim");
    registro.forEach(r => txt(`${r.hora}  ${L("código", "code")} ${r.codigo}  ${r.cmd}`));
  }
  function verSecretos() {
    txt(L("hay 3 secretos escondidos en esta terminal.", "there are 3 secrets hidden in this terminal."));
    out(`${L("encontraste", "found")}: ${hallados.length}/3 · ${f(L("pista", "hint"), L("pista", "hint"))}`);
  }
  function verScript() {
    const N = FS.N;
    out(`<span class="dim">#!/bin/zsh
# ${N.cont} — ${L("le escribe a Felix sin mostrar su mail", "writes to Felix without showing his email")}</span>
read -p "${L("nombre", "name")}: " nombre
read -p "mail: " mail
read -p "${L("mensaje", "message")}: " mensaje
curl -X POST /  -d form-name=contacto  -d nombre="$nombre"  -d email="$mail"  -d mensaje="$mensaje"`, "", "pre");
    out(`${L("ejecutalo con", "run it with")} ${f("./" + N.cont, "./" + N.cont, "ex")}`, "dim");
  }

  /* ============================ ARCHIVOS ============================ */
  function sistema() {
    const N = idioma === "en"
      ? { sobre: "about.txt", exp: "experience.txt", serv: "services.txt", hab: "skills.txt", proy: "projects", cont: "contact.sh", log: "errors.log" }
      : { sobre: "sobre-mi.txt", exp: "experiencia.txt", serv: "servicios.txt", hab: "habilidades.txt", proy: "proyectos", cont: "contacto.sh", log: "errores.log" };
    const proyectos = {};
    PROYECTOS.forEach(orig => { proyectos[slug(proyectoT(orig).titulo) + ".md"] = { tipo: "archivo", ver: () => verProyecto(orig), orig }; });
    const hijos = {
      [N.sobre]: { tipo: "archivo", ver: verSobre },
      [N.exp]: { tipo: "archivo", ver: verExperiencia },
      [N.serv]: { tipo: "archivo", ver: verServicios },
      [N.hab]: { tipo: "archivo", ver: verHabilidades },
      [N.proy]: { tipo: "dir", hijos: proyectos },
      [N.cont]: { tipo: "ejec", correr: (id) => contacto(id) },
      [N.log]: { tipo: "archivo", ver: verErrores },
      ".secretos": { tipo: "archivo", ver: verSecretos },
    };
    if (D.cv) hijos["cv.md"] = { tipo: "archivo", ver: verCv };
    if (D.contacto.cv) hijos["cv.pdf"] = { tipo: "enlace", url: "/" + D.contacto.cv, pdf: true };
    if (D.contacto.cvEn) hijos["cv-en.pdf"] = { tipo: "enlace", url: "/" + D.contacto.cvEn, pdf: true };
    if (D.contacto.linkedin) hijos["linkedin.url"] = { tipo: "enlace", url: D.contacto.linkedin };
    if (D.contacto.github) hijos["github.url"] = { tipo: "enlace", url: D.contacto.github };
    return { raiz: { tipo: "dir", hijos }, N };
  }
  let FS = sistema();
  let cwd = []; // carpeta actual, desde ~
  const rutaTexto = () => "~" + (cwd.length ? "/" + cwd.join("/") : "");

  // convierte una ruta escrita en un nodo; fuera de ~ no se puede ir
  function resolver(ruta = "") {
    if (ruta.startsWith("/")) return { error: "fuera" };
    const partes = ruta.startsWith("~") ? [] : [...cwd];
    for (const seg of ruta.replace(/^~\/?/, "").split("/").filter(Boolean)) {
      if (seg === ".") continue;
      if (seg === "..") { if (!partes.length) return { error: "fuera" }; partes.pop(); continue; }
      partes.push(seg);
    }
    let nodo = FS.raiz;
    for (const seg of partes) {
      if (nodo.tipo !== "dir" || !nodo.hijos[seg]) return { error: "noexiste" };
      nodo = nodo.hijos[seg];
    }
    return { nodo, partes };
  }
  // botón de archivo con el comando que corresponde a su tipo
  function archivoBtn(nombre, nodo, pref = "") {
    const ruta = pref + nombre;
    if (nodo.tipo === "dir") return f(nombre + "/", `cd ${ruta}`, "dir");
    if (nodo.tipo === "ejec") return f(nombre + "*", `./${ruta}`, "ex");
    if (nodo.tipo === "enlace") return f(nombre, `open ${ruta}`, "lnk");
    return f(nombre, `cat ${ruta}`);
  }

  /* ============================ PROMPT ============================ */
  let ultimo = 0; // código de salida del último comando ($?)
  const usuario = () => L("visitante", "visitor");
  const ps1Html = () => `${ultimo ? `<span class="err">✗ ${ultimo}</span> ` : ""}${usuario()}@portfolio:${esc(rutaTexto())}$`;
  function actualizarPrompt() {
    if (!pendiente) ps1El.innerHTML = ps1Html();
    $(".titulo").textContent = `${usuario()}@portfolio: ${rutaTexto()} — zsh`;
  }
  const eco = (cmd) => out(`<span class="ps1">${ps1Html()}</span> ${esc(cmd)}`, "eco");

  /* ============================ PREGUNTAS (read) ============================ */
  let pendiente = null;
  function pedir(etiqueta, { segundos = 0, opciones = null } = {}) {
    return new Promise(res => {
      const p = { etiqueta };
      p.fin = (v) => {
        if (pendiente !== p) return;
        pendiente = null;
        clearTimeout(p.t);
        activa.classList.remove("esperando");
        actualizarPrompt();
        if (opciones) pintarAtajos();
        res(v);
      };
      pendiente = p;
      activa.classList.add("esperando");
      ps1El.textContent = etiqueta;
      if (opciones) pintarAtajos(opciones.map(([t, v]) => ({ t, resp: v })));
      if (segundos) p.t = setTimeout(() => p.fin(null), segundos * 1000);
      if (!esTactil) input.focus({ preventScroll: true });
      bajar();
    });
  }
  function responder(v) {
    if (!pendiente) return;
    out(`<span class="warn">${esc(pendiente.etiqueta)}</span>${esc(v)}`);
    pendiente.fin(v);
  }

  /* ============================ LOGROS ============================ */
  const SECRETOS = [
    { id: "aprobacion", es: "Aprobación humana", en: "Human approval",
      vaga: ["a mis agentes no les gusta que borren cosas sin permiso…", "my agents don't like it when things get deleted without permission…"],
      clara: ["probá escribir: sudo rm -rf /", "try typing: sudo rm -rf /"] },
    { id: "romper", es: "A prueba de errores", en: "Error-proof",
      vaga: ["todo flujo se cae alguna vez. ¿qué pasa si lo rompés?", "every workflow fails sometime. what happens if you break it?"],
      clara: ["probá escribir: romper", "try typing: break"] },
    { id: "piloto", es: "Piloto automático", en: "Autopilot",
      vaga: ["hay un código famoso de los videojuegos: ↑↑↓↓…", "there's a famous video game code: ↑↑↓↓…"],
      clara: ["escribí konami (o tocá ???)", "type konami (or tap ???)"] },
  ];
  let hallados = [];
  try { hallados = JSON.parse(leer("terminal-logros") || "[]").filter(id => SECRETOS.some(s => s.id === id)); } catch (e) {}
  const nivelPista = {};
  function pintarLogros() {
    const b = $(".logros");
    b.textContent = hallados.length === 3 ? L("🏆 secretos 3/3", "🏆 secrets 3/3") : `${L("secretos", "secrets")} ${hallados.length}/3`;
    b.setAttribute("aria-label", L(`Secretos encontrados: ${hallados.length} de 3. Tocá para una pista.`, `Secrets found: ${hallados.length} of 3. Tap for a hint.`));
  }
  function logro(id) {
    if (hallados.includes(id)) return;
    hallados.push(id);
    guardar("terminal-logros", JSON.stringify(hallados));
    pintarLogros();
    const s = SECRETOS.find(x => x.id === id);
    const aviso = $(".logro-aviso");
    aviso.textContent = hallados.length === 3
      ? L(`🏆 ¡encontraste los 3 secretos! el último: ${s.es}`, `🏆 you found all 3 secrets! last one: ${s.en}`)
      : L(`🔓 logro desbloqueado: ${s.es} (${hallados.length}/3)`, `🔓 achievement unlocked: ${s.en} (${hallados.length}/3)`);
    aviso.hidden = false;
    clearTimeout(logro.t);
    logro.t = setTimeout(() => { aviso.hidden = true; }, 3500);
  }
  $(".logros").addEventListener("click", () => ejecutar(L("pista", "hint")));
  function pintarBarra() {
    $$(".idiomas button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === idioma));
    $(".escribime").textContent = L("✉ Escribime", "✉ Contact me");
  }
  $$(".idiomas button").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.lang !== idioma) ejecutar(b.dataset.lang === "en" ? "idioma en" : "lang es");
  }));
  $(".escribime").addEventListener("click", () => {
    ejecutar("./" + FS.N.cont);
    setTimeout(() => input.focus({ preventScroll: true }), 50); // acá sí abre el teclado: la persona quiere escribir
  });

  /* ============================ COMANDOS ============================ */
  const chat = [];
  async function pasos(id, lista) {
    for (const [texto, clase, ms] of lista) {
      if (id !== corrida) return 130;
      txt(texto, clase);
      await sleep(menosMovimiento ? 0 : ms ?? 450);
    }
    return 0;
  }

  const CMDS = {
    help() {
      const N = FS.N;
      const fila = (titulo, cmds) => out(`<span class="dim">${esc(titulo.padEnd(10))}</span>${cmds.map(c => f(c, c)).join(" · ")}`);
      txt(L("comandos (tocá cualquiera):", "commands (tap any of them):"));
      fila(L("navegar", "browse"), ["ls", `cd ${N.proy}`, `cat ${N.sobre}`, "pwd", "clear"]);
      fila(L("sobre mí", "about me"), ["neofetch", "whoami", "man felix", `cat ${N.exp}`, `cat ${N.hab}`]);
      fila(L("hablemos", "let's talk"), ["./" + N.cont, L("diagnostico", "diagnose"), L("preguntar ¿qué hacés?", "ask what do you do?")]);
      fila(L("ver", "see"), ["demo", L("proyectos", "projects"), "cv", "git log", "linkedin"]);
      fila("extras", [L("tema ambar", "theme amber"), L("idioma en", "lang es"), L("clima", "weather"), "history", "date"]);
      txt(L("también podés escribir una pregunta, como en un chat.", "you can also type a question, like in a chat."), "dim");
      out(`👀 ${L(`hay 3 secretos (encontraste ${hallados.length})`, `there are 3 secrets (you found ${hallados.length})`)} · ${f(L("pista", "hint"), L("pista", "hint"))}`, "dim");
    },
    ls(args) {
      const flags = args.filter(a => a.startsWith("-")).join("");
      const ruta = args.find(a => !a.startsWith("-")) || "";
      const r = resolver(ruta);
      if (r.error === "fuera") { txt(`ls: ${L("permiso denegado", "permission denied")}: ${ruta}`, "err"); return 1; }
      if (r.error) { txt(`ls: ${ruta}: ${L("no existe el archivo o el directorio", "no such file or directory")}`, "err"); return 2; }
      if (r.nodo.tipo !== "dir") { out(archivoBtn(ruta, r.nodo)); return 0; }
      const pref = ruta && !ruta.endsWith("/") ? ruta + "/" : ruta;
      const items = Object.entries(r.nodo.hijos).filter(([n]) => flags.includes("a") || !n.startsWith("."));
      if (flags.includes("l")) {
        const perm = (n) => (n.tipo === "dir" ? "drwxr-xr-x" : n.tipo === "ejec" ? "-rwxr-xr-x" : "-rw-r--r--");
        out(items.map(([n, nodo]) => `<span class="dim">${perm(nodo)}</span><span class="dim">felix</span>${archivoBtn(n, nodo, pref)}`).join(""), "lsl", "div")
          .style.gridTemplateColumns = "auto auto 1fr";
      } else {
        out(items.map(([n, nodo]) => archivoBtn(n, nodo, pref)).join(""), "ls", "div");
      }
      return 0;
    },
    cd(args) {
      const ruta = args[0] || "~";
      const r = resolver(ruta);
      if (r.error === "fuera") { txt(L(`cd: permiso denegado: ${ruta}  (acá solo está mi portfolio 😉)`, `cd: permission denied: ${ruta}  (only my portfolio lives here 😉)`), "err"); return 1; }
      if (r.error) { txt(`cd: ${L("no existe el directorio", "no such file or directory")}: ${ruta}`, "err"); return 1; }
      if (r.nodo.tipo !== "dir") { txt(`cd: ${L("no es un directorio", "not a directory")}: ${ruta}`, "err"); return 1; }
      cwd = r.partes;
      return 0;
    },
    pwd() { txt("/home/felix" + (cwd.length ? "/" + cwd.join("/") : "")); },
    cat(args) {
      if (!args.length) { txt(L("uso: cat <archivo>", "usage: cat <file>"), "dim"); return 1; }
      let codigo = 0;
      for (const a of args) {
        const r = resolver(a);
        if (r.error) { txt(`cat: ${a}: ${r.error === "fuera" ? L("permiso denegado", "permission denied") : L("no existe el archivo o el directorio", "no such file or directory")}`, "err"); codigo = 1; continue; }
        const n = r.nodo;
        if (n.tipo === "dir") { txt(`cat: ${a}: ${L("es un directorio", "is a directory")}`, "err"); codigo = 1; }
        else if (n.tipo === "ejec") verScript();
        else if (n.pdf) out(`<span class="faint">%PDF-1.7 ���� ⌂▒░▓ … </span>${L("(es un PDF, probá", "(it's a PDF, try")} ${f("open " + a, "open " + a)})`);
        else if (n.tipo === "enlace") out(`<a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.url)}</a>`);
        else n.ver();
      }
      return codigo;
    },
    open(args) {
      const a = args[0];
      if (!a) { txt(L("uso: open <archivo>", "usage: open <file>"), "dim"); return 1; }
      const r = resolver(a);
      if (r.error) { txt(`open: ${a}: ${L("no existe el archivo", "no such file")}`, "err"); return 1; }
      if (r.nodo.tipo === "enlace") { window.open(r.nodo.url, "_blank", "noopener"); txt(L(`abriendo ${a}…`, `opening ${a}…`), "dim"); return 0; }
      return CMDS.cat([a]);
    },
    clear() { salida.innerHTML = ""; },
    whoami() { txt(usuario()); out(`${L("(el que trabaja acá es felix · probá", "(the one who works here is felix · try")} ${f("man felix", "man felix")})`, "dim"); },
    date() { txt(new Date().toLocaleString(L("es-AR", "en-US"), { dateStyle: "full", timeStyle: "short" })); },
    uptime() { txt(L("activo desde 2025 · automatizando procesos y armando agentes de IA", "up since 2025 · automating processes and building AI agents")); },
    history() { historial.forEach((h, i) => out(`<span class="dim">${String(i + 1).padStart(4)}</span>  ${f(h, h)}`)); },
    man(args) {
      if ((args[0] || "").toLowerCase() !== "felix") { txt(L(`No hay entrada de manual para ${args[0] || "(nada)"} · probá: man felix`, `No manual entry for ${args[0] || "(nothing)"} · try: man felix`), "err"); return 1; }
      const N = FS.N;
      const bio = idioma === "en" ? (EN.bio || D.bio) : D.bio;
      out(`<span class="b">FELIX(1)</span>                ${L("Manual de usuario", "User Manual")}                <span class="b">FELIX(1)</span>

<span class="b acc">${L("NOMBRE", "NAME")}</span>
       felix — ${L("automatización e IA para pymes, emprendedores y equipos remotos", "automation and AI for SMBs, entrepreneurs and remote teams")}

<span class="b acc">${L("SINOPSIS", "SYNOPSIS")}</span>
       ./${N.cont} [--${L("proyecto", "project")} "${L("lo que querés automatizar", "what you want to automate")}"]

<span class="b acc">${L("DESCRIPCIÓN", "DESCRIPTION")}</span>
       ${esc(bio[0])}
       ${esc(bio[1] || "")}

<span class="b acc">${L("SERVICIOS", "SERVICES")}</span>
${SERVICIOS[idioma].map(([t]) => `       • ${esc(t)}`).join("\n")}

<span class="b acc">${L("VER TAMBIÉN", "SEE ALSO")}</span>
       ${f("cat " + N.hab, "cat " + N.hab)}, ${f("ls " + N.proy, "ls " + N.proy)}, ${f("./" + N.cont, "./" + N.cont)}`, "", "pre");
    },
    neofetch() {
      const colores = ["#ff5f57", "#febc2e", "#28c840", "#3ff3ff", "#4fa3ff", "#bd93f9", "#ff4fd8", "#e8e8e8"];
      const dato = (k, v) => `<p><b>${esc(k)}:</b> ${v}</p>`;
      out(`<pre class="neo-logo" aria-hidden="true">████████  ██      ██
██        ████  ████
██████    ██  ██  ██
██        ██      ██
██        ██      ██</pre><div class="neo-info">
        <h1><b>felix</b>@<b>portfolio</b></h1><p>---------------</p>
        ${dato(L("Nombre", "Name"), esc(D.nombre))}
        ${dato(L("Rol", "Role"), esc(L(D.rol, "Automation & AI")))}
        ${dato(L("Ubicación", "Location"), esc(L(D.ubicacion.replace(/, AR$/, ", Argentina"), EN.ubicacion || D.ubicacion)))}
        ${dato(L("Para", "For"), L("pymes, emprendedores y equipos remotos", "SMBs, entrepreneurs and remote teams"))}
        ${dato("Stack", "n8n · Claude · Python · Apps Script · Google Sheets")}
        ${dato("Bots", "WhatsApp · Telegram")}
        ${dato(L("Estado", "Status"), D.disponible ? `<span class="ok">●</span> ${L("disponible para proyectos", "available for projects")}` : L("agenda llena", "fully booked"))}
        ${D.disponibilidad ? dato(L("Horario", "Hours"), esc(L(D.disponibilidad, EN.disponibilidad || D.disponibilidad))) : ""}
        ${D.destacado ? `<p class="destacado">★ <a href="${esc(D.destacado.url)}" target="_blank" rel="noopener">${esc(L(D.destacado.texto, EN.destacado || D.destacado.texto))}</a>${(D.destacado.templates || []).map((t, i) => ` · <a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(L(t.texto, (EN.destacadoTemplates || [])[i] || t.texto))}</a>`).join("")}${D.destacado.perfil ? ` · <a href="${esc(D.destacado.perfil)}" target="_blank" rel="noopener">${L("perfil de creador", "creator profile")}</a>` : ""}</p>` : ""}
        <div class="neo-colores" aria-hidden="true">${colores.map(c => `<i style="background:${c}"></i>`).join("")}</div>
      </div>`, "neo", "div");
    },
    echo(args, id, resto) {
      txt(resto.replace(/\$\?/g, String(ultimo)).replace(/\$USER/g, usuario()).replace(/^["']|["']$/g, ""));
    },
    exit() { out(`${L("no se puede salir de una web 😉 pero podés escribirme:", "you can't exit a website 😉 but you can write to me:")} ${f("./" + FS.N.cont, "./" + FS.N.cont, "ex")}`); },
    vim() { txt(L("nadie sale vivo de vim 😅 probá: cat", "nobody gets out of vim alive 😅 try: cat"), "warn"); return 1; },
    async ping(args, id) {
      const host = (args[0] || "").toLowerCase();
      if (!host) { txt(L("uso: ping felix", "usage: ping felix"), "dim"); return 1; }
      if (host !== "felix") { txt(`ping: ${host}: ${L("host desconocido", "unknown host")}`, "err"); return 2; }
      txt("PING felix (portfolio): 56 data bytes", "dim");
      await sleep(500);
      if (id !== corrida) return 130;
      txt(D.disponible ? L("pong ✓ felix está online y disponible para proyectos", "pong ✓ felix is online and available for projects") : L("pong ✓ felix está online (con la agenda llena)", "pong ✓ felix is online (fully booked)"), "ok");
    },

    // atajos con nombre de sección
    servicios() { return CMDS.cat([FS.N.serv]); },
    proyectos() { return CMDS.ls([FS.N.proy]); },
    habilidades() { return CMDS.cat([FS.N.hab]); },
    contacto(args, id) { return contacto(id); },
    cv() {
      // el CV es largo: queda a la vista desde el principio, no desde los botones del final
      const eco = salida.lastElementChild;
      const codigo = CMDS.cat(["~/cv.md"]);
      if (eco) { verDesde = eco; }
      return codigo;
    },
    async wget(args, id) {
      const a = args.find(x => !x.startsWith("-"));
      if (!a) { txt(L("uso: wget cv.pdf   (o wget cv-en.pdf)", "usage: wget cv.pdf   (or wget cv-en.pdf)"), "dim"); return 1; }
      const r = resolver(a);
      if (r.error) { txt(`wget: ${a}: ${L("no existe el archivo", "no such file")}`, "err"); return 1; }
      if (!r.nodo.pdf) { txt(L("wget: por ahora solo se descargan los CV: cv.pdf y cv-en.pdf", "wget: for now only the CVs can be downloaded: cv.pdf and cv-en.pdf"), "warn"); return 1; }
      const nombre = r.nodo.url.split("/").pop();
      let kb = "";
      try { const h = await fetch(r.nodo.url, { method: "HEAD" }); const n = +h.headers.get("content-length"); if (n) kb = `${Math.round(n / 1024)} KB`; } catch (e) {}
      if (id !== corrida) return 130;
      txt(`--${new Date().toLocaleTimeString("es-AR")}--  ${location.origin}${r.nodo.url}`, "dim");
      txt(`${L("Guardando en", "Saving to")}: '${nombre}'`, "dim");
      const barra = txt("", "acc");
      for (let p = 0; p <= 100; p += 10) {
        if (id !== corrida) return 130;
        if (menosMovimiento && p < 100) continue;
        barra.textContent = `${nombre}  [${"█".repeat(p / 10)}${"░".repeat(10 - p / 10)}] ${String(p).padStart(3)}%  ${kb}`;
        await sleep(menosMovimiento ? 0 : 80);
      }
      descargar(r.nodo.url, nombre);
      txt(`✓ '${nombre}' ${L("guardado", "saved")}${kb ? ` (${kb})` : ""}`, "ok");
    },
    git(args) {
      const sub = (args[0] || "").toLowerCase();
      const C = { ...D.cv, ...((idioma === "en" && EN.cv) || {}) };
      if (sub === "log") {
        C.historial.forEach((h, i) => out(`<span class="acc">*</span> <span class="warn">${hashCorto(h.texto)}</span>${i ? "" : ` <span class="ok">(HEAD -> main)</span>`} <span class="dim">${esc(h.anio.padEnd(4))}</span> ${esc(h.tipo)}: ${esc(h.texto)}`));
        return 0;
      }
      if (sub === "status") {
        txt(L("En la rama main", "On branch main"));
        txt(L("nada para commitear, el árbol de trabajo está limpio", "nothing to commit, working tree clean"));
        out(`${L("(y disponible para proyectos:", "(and available for projects:")} ${f("./" + FS.N.cont, "./" + FS.N.cont, "ex")})`, "dim");
        return 0;
      }
      if (!sub) { out(`${L("uso", "usage")}: ${f("git log", "git log")} · ${f("git status", "git status")}`, "dim"); return 1; }
      out(`git: '${esc(sub)}' ${L("no es un comando de git. probá:", "is not a git command. try:")} ${f("git log", "git log")}`, "err");
      return 1;
    },
    linkedin() { return CMDS.open(["~/linkedin.url"]); },

    demo: (args, id) => (/^(extracto|statement|banco|bank)/i.test(args[0] || "") ? pasos(id, [
      [L("▶ demo: extracto bancario → Excel  (simulación con datos de ejemplo)", "▶ demo: bank statement → Excel  (simulation with sample data)"), "b", 600],
      [L("  leyendo extracto_ejemplo.pdf… ✓ movimientos extraídos", "  reading sample_statement.pdf… ✓ transactions extracted"), "acc", 700],
      [L("  clasificando con el diccionario… ✓", "  classifying with the dictionary… ✓"), "acc", 700],
      [L("  los de baja confianza → hoja de revisión humana", "  low-confidence ones → human review sheet"), "warn", 600],
      [L("  controlando que cierren los saldos… ✓", "  checking that balances reconcile… ✓"), "acc", 600],
      [L("✓ Excel listo", "✓ Excel ready"), "ok", 400],
      [L("→ el caso real: cat proyectos/motor-de-extraccion-bancaria.md", "→ the real case: cat projects/bank-statement-extraction-engine.md"), "dim", 0],
    ]) : pasos(id, [
      [L("▶ demo: agente revisor de comprobantes  (simulación con datos de ejemplo)", "▶ demo: payment receipt review agent  (simulation with sample data)"), "b", 600],
      [L("  leyendo comprobante_ejemplo.pdf con IA… ✓ monto, fecha y emisor", "  reading sample_receipt.pdf with AI… ✓ amount, date and sender"), "acc", 800],
      [L("  buscando en los pagos esperados (Google Sheets)… ✓ coincide con un pago", "  looking it up in expected payments (Google Sheets)… ✓ matches a payment"), "acc", 800],
      [L("  decisión del agente: aprobar · pidiendo OK por Telegram…", "  agent decision: approve · asking for OK on Telegram…"), "warn", 1000],
      [L("  ✓ una persona aprobó (si nadie contesta a tiempo: SIN RESPUESTA)", "  ✓ a person approved (if nobody answers in time: NO RESPONSE)"), "ok", 700],
      [L("  registrado en Sheets ✓ · sin errores, sin alertas", "  logged in Sheets ✓ · no errors, no alerts"), "acc", 600],
      [L("✓ listo: el agente decide, una persona aprueba", "✓ done: the agent decides, a person approves"), "ok", 400],
      [L("→ el caso real: cat proyectos/agente-revisor-de-comprobantes.md · otra demo: demo extracto", "→ the real case: cat projects/payment-receipt-review-agent.md · another demo: demo statement"), "dim", 0],
    ])),

    async diagnostico(args, id) {
      const qs = L(
        ["¿Qué tarea repetís y te gustaría automatizar?", "¿Cada cuánto la hacés y cuánto tiempo te lleva?", "¿Con qué herramientas? (Excel, Gmail, WhatsApp, un sistema…)"],
        ["What repetitive task would you like to automate?", "How often do you do it and how long does it take?", "Which tools do you use? (Excel, Gmail, WhatsApp, some software…)"]);
      txt(L("▶ diagnóstico rápido · 3 preguntas (Esc para salir)", "▶ quick assessment · 3 questions (Esc to quit)"), "b");
      const r = [];
      for (let i = 0; i < qs.length; i++) {
        txt(`${i + 1}/3 ${qs[i]}`, "acc");
        const a = await pedir("> ");
        if (a === null || id !== corrida) return 130;
        r.push(a.trim() || "—");
      }
      const mensaje = L(`Tarea: ${r[0]}\nFrecuencia y tiempo: ${r[1]}\nHerramientas: ${r[2]}`, `Task: ${r[0]}\nFrequency and time: ${r[1]}\nTools: ${r[2]}`);
      const ok = await pedir(L("¿se lo mando a Felix? [s/n] ", "send it to Felix? [y/n] "), { opciones: [[L("sí", "yes"), "s"], ["no", "n"]] });
      if (ok === null || id !== corrida) return 130;
      if (!SI.test(ok.trim())) { txt(L("ok, no se mandó nada. cuando quieras: ./contacto.sh", "ok, nothing was sent. whenever you want: ./contact.sh"), "dim"); return 0; }
      return contacto(id, mensaje);
    },

    async preguntar(args, id, resto) {
      if (!resto) { txt(L("uso: preguntar <tu pregunta>   ej: preguntar ¿qué hacés?", "usage: ask <your question>   e.g.: ask what do you do?"), "dim"); return 1; }
      chat.push({ role: "user", content: resto });
      const espera = txt(L("monstruito está pensando…", "monstruito is thinking…"), "dim");
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 15000);
        const res = await fetch((D.agente && D.agente.endpoint) || "/api/chat", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: chat.slice(-8) }), signal: ctrl.signal,
        });
        clearTimeout(t);
        const data = await res.json().catch(() => ({}));
        espera.remove();
        if (id !== corrida) return 130;
        if (data.limit || res.status === 429) {
          chat.pop();
          out(`${L("monstruito ya respondió mucho por hoy. te contesta Felix en persona:", "monstruito has answered a lot today. Felix will reply in person:")} ${f("./" + FS.N.cont, "./" + FS.N.cont, "ex")}`, "warn");
          return 1;
        }
        if (!res.ok || !data.reply) throw new Error(res.status);
        chat.push({ role: "assistant", content: data.reply });
        out(`<b>monstruito&gt;</b> ${esc(data.reply)}`, "bot");
        if (typeof data.quedan === "number") txt(L(`(te quedan ${data.quedan} preguntas hoy)`, `(${data.quedan} questions left today)`), "dim");
        return 0;
      } catch (err) {
        espera.remove();
        chat.pop();
        out(`${L("monstruito está durmiendo (sin conexión con la IA). escribile a Felix:", "monstruito is asleep (no AI connection). write to Felix:")} ${f("./" + FS.N.cont, "./" + FS.N.cont, "ex")}`, "err");
        return 1;
      }
    },

    tema(args) {
      const pedido = (args[0] || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      const nombre = TEMAS[pedido] ? pedido : TEMAS_EN[pedido];
      if (!nombre) {
        txt(L("uso: tema <color>", "usage: theme <color>"), "dim");
        out(Object.keys(TEMAS).map(t => f(t, `tema ${t}`)).join(" · "));
        return 1;
      }
      ponerTema(nombre);
      txt(L(`✓ tema ${nombre}`, `✓ theme ${Object.keys(TEMAS_EN).find(k => TEMAS_EN[k] === nombre) || nombre}`), "ok");
    },

    idioma(args) {
      const nuevo = /^(en|english|ingl[eé]s)$/i.test(args[0] || "") ? "en" : /^(es|espa[nñ]ol|castellano|spanish)$/i.test(args[0] || "") ? "es" : null;
      if (!nuevo) { txt(L("uso: idioma en   (o idioma es)", "usage: lang es   (or lang en)"), "dim"); return 1; }
      idioma = nuevo;
      guardar("terminal-idioma", idioma);
      FS = sistema();
      cwd = [];
      document.documentElement.lang = idioma;
      pintarAtajos();
      pintarLogros();
      pintarBarra();
      arranque();
    },

    async clima(args, id) {
      const k = D.clima || { ciudad: "Mendoza", lat: -32.89, lon: -68.83 };
      const espera = txt(L("consultando el clima…", "checking the weather…"), "dim");
      try {
        const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${k.lat}&longitude=${k.lon}&current=temperature_2m,weather_code&timezone=auto`);
        const w = (await r.json()).current;
        espera.remove();
        if (id !== corrida) return 130;
        const c = w.weather_code;
        const desc = c === 0 ? L("despejado", "clear") : c <= 3 ? L("algo nublado", "partly cloudy") : c <= 48 ? L("niebla", "fog")
          : c <= 57 ? L("llovizna", "drizzle") : c <= 67 ? L("lluvia", "rain") : c <= 77 ? L("nieve", "snow")
          : c <= 82 ? L("chaparrones", "showers") : L("tormenta", "storm");
        txt(`${k.ciudad}: ${Math.round(w.temperature_2m)}°C, ${desc}`);
        return 0;
      } catch (err) {
        espera.remove();
        txt(L("clima: no pude consultar el clima ahora", "weather: couldn't check the weather right now"), "err");
        return 1;
      }
    },

    /* ---------- secretos ---------- */
    romper(args, id) {
      logro("romper");
      return pasos(id, [
        [L("▶ flujo: comprobante → Google Sheets  (simulación)", "▶ workflow: receipt → Google Sheets  (simulation)"), "b", 600],
        [L("  ✓ comprobante leído", "  ✓ receipt read"), "acc", 600],
        [L("  ❌ Google Sheets no responde (error 503)", "  ❌ Google Sheets is not responding (error 503)"), "err", 800],
        [L("  reintento 1/3 en 2 s… ❌", "  retry 1/3 in 2 s… ❌"), "warn", 1100],
        [L("  reintento 2/3 en 4 s… ✓ recuperado", "  retry 2/3 in 4 s… ✓ recovered"), "ok", 900],
        [L("  📨 aviso a Telegram: \"Sheets falló, se reintentó y anduvo\"", "  📨 Telegram alert: \"Sheets failed, retried and worked\""), "acc", 700],
        [L("✓ el flujo terminó sin perder datos", "✓ the workflow finished without losing data"), "ok", 400],
        [L("así manejo los errores: reintentos, registro y aviso a una persona.", "that's how I handle errors: retries, logging and a heads-up to a person."), "dim", 0],
      ]);
    },
    async piloto(args, id) {
      logro("piloto");
      const N = FS.N;
      const revisor = D.proyectos.find(p => p.titulo === "Agente revisor de comprobantes") || D.proyectos[0];
      txt(L("▶ piloto automático activado (Esc para frenar)", "▶ autopilot on (Esc to stop)"), "b");
      const ruta = ["ls", `cat ${N.sobre}`, `cd ${N.proy}`, "ls", `cat ${slug(proyectoT(revisor).titulo)}.md`, "cd ..", "demo"];
      for (const cmd of ruta) {
        await sleep(900);
        if (menosMovimiento) input.value = cmd;
        else for (const ch of cmd) { if (id !== corrida) return 130; input.value += ch; await sleep(55); }
        await sleep(250);
        if (id !== corrida) return 130;
        input.value = "";
        eco(cmd);
        await despachar(cmd, id);
        actualizarPrompt();
        await sleep(cmd === "demo" ? 0 : 1600);
      }
      if (id !== corrida) return 130;
      out(`✓ ${L("fin del recorrido. este recorrido también fue automatizado 😉 · para hablar:", "tour finished. this tour was automated too 😉 · to talk:")} ${f("./" + N.cont, "./" + N.cont, "ex")}`, "ok");
    },
    pista() {
      const s = SECRETOS.find(x => !hallados.includes(x.id));
      if (!s) { txt(L("🏆 ya encontraste los 3 secretos. ¡gracias por jugar!", "🏆 you already found all 3 secrets. thanks for playing!"), "ok"); return 0; }
      const clara = nivelPista[s.id] === 1;
      nivelPista[s.id] = 1;
      txt("💡 " + L(...(clara ? s.clara : s.vaga)), "warn");
      if (!clara) txt(L("(si no sale, pedí otra pista)", "(stuck? ask for another hint)"), "dim");
    },
    misterio(args, id) {
      const faltan = SECRETOS.filter(x => !hallados.includes(x.id));
      const lista = faltan.length ? faltan : SECRETOS;
      const s = lista[Math.floor(Math.random() * lista.length)];
      const cmd = { aprobacion: "sudo rm -rf /", romper: L("romper", "break"), piloto: "konami" }[s.id];
      eco(cmd);
      return despachar(cmd, id);
    },
  };
  const ALIAS = {
    ayuda: "help", "?": "help", limpiar: "clear", cls: "clear", abrir: "open", ver: "cat", logout: "exit", salir: "exit",
    vi: "vim", nano: "vim", emacs: "vim", descargar: "wget", download: "wget", resume: "cv", ask: "preguntar", theme: "tema", lang: "idioma", language: "idioma", weather: "clima",
    break: "romper", autopilot: "piloto", konami: "piloto", hint: "pista", pistas: "pista", "???": "misterio",
    services: "servicios", projects: "proyectos", skills: "habilidades", contact: "contacto",
    diagnose: "diagnostico", "diagnóstico": "diagnostico", "quien-soy": "whoami", quiensoy: "whoami",
  };
  const NOMBRES = {
    es: ["help", "ayuda", "ls", "cd", "pwd", "cat", "open", "clear", "whoami", "date", "uptime", "history", "man", "neofetch", "echo",
      "demo", "diagnostico", "preguntar", "tema", "idioma", "clima", "pista", "servicios", "proyectos", "habilidades", "contacto", "cv", "wget", "git", "linkedin", "ping", "exit"],
    en: ["help", "ls", "cd", "pwd", "cat", "open", "clear", "whoami", "date", "uptime", "history", "man", "neofetch", "echo",
      "demo", "diagnose", "ask", "theme", "lang", "weather", "hint", "services", "projects", "skills", "contact", "cv", "wget", "git", "linkedin", "ping", "exit"],
  };

  /* ---------- tema (color de acento) ---------- */
  const TEMAS = { cian: "#3ff3ff", ambar: "#ffb000", blanco: "#e8e8e8", naranja: "#ff7a2f", azul: "#4fa3ff", violeta: "#bd93f9", magenta: "#ff4fd8" };
  const TEMAS_EN = { cyan: "cian", amber: "ambar", white: "blanco", orange: "naranja", blue: "azul", violet: "violeta", purple: "violeta" };
  function ponerTema(nombre) {
    const hex = TEMAS[nombre];
    if (!hex) return;
    const [r, g, b] = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16));
    document.documentElement.style.setProperty("--acc", hex);
    document.documentElement.style.setProperty("--acc-soft", `rgba(${r}, ${g}, ${b}, .12)`);
    guardar("terminal-tema", nombre);
  }
  ponerTema(leer("terminal-tema") || "cian");

  /* ---------- aprobación humana (sudo, rm, borrar…) ---------- */
  async function aprobacion(id, texto) {
    logro("aprobacion");
    txt(L(`⚠ "${texto}" es una acción destructiva: requiere aprobación humana.`, `⚠ "${texto}" is a destructive action: it requires human approval.`), "warn");
    const cuenta = txt("", "dim");
    let quedan = 10;
    const pintar = () => { cuenta.textContent = L(`se cancela solo en ${quedan} s si nadie responde`, `auto-cancels in ${quedan} s if nobody answers`); };
    pintar();
    const reloj = setInterval(() => { quedan = Math.max(0, quedan - 1); pintar(); }, 1000);
    const a = await pedir(L("¿aprobás? [s/n] ", "approve? [y/n] "), { segundos: 10, opciones: [[L("sí, aprobar", "yes, approve"), "s"], ["no", "n"]] });
    clearInterval(reloj);
    if (id !== corrida) return 130;
    if (a === null) {
      cuenta.textContent = L("SIN RESPUESTA → cancelado ✓", "NO RESPONSE → cancelled ✓");
      txt(L("así trabajan mis agentes: nada se ejecuta sin que una persona lo apruebe.", "that's how my agents work: nothing runs unless a person approves it."), "dim");
      return 1;
    }
    if (SI.test(a.trim())) { txt(L("✓ aprobado por una persona. tranqui: era una prueba, no se borró nada 😉", "✓ approved by a person. relax: it was a test, nothing was deleted 😉"), "ok"); return 0; }
    txt(L("✓ rechazado: no se ejecutó nada.", "✓ rejected: nothing was run."), "ok");
    return 1;
  }

  /* ---------- ./contacto.sh: le escribe a Felix por el formulario de Netlify ---------- */
  async function contacto(id, mensajeArmado = "") {
    txt(L(`${FS.N.cont} — tu mensaje le llega a Felix por mail (Esc para cancelar)`, `${FS.N.cont} — your message reaches Felix by email (Esc to cancel)`), "dim");
    let nombre, mail, mensaje = mensajeArmado;
    while (!nombre) {
      const v = await pedir(L("nombre: ", "name: "));
      if (v === null || id !== corrida) return 130;
      if (v.trim()) nombre = v.trim(); else txt(L("el nombre no puede quedar vacío", "name can't be empty"), "err");
    }
    while (!mail) {
      const v = await pedir("mail: ");
      if (v === null || id !== corrida) return 130;
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) mail = v.trim(); else txt(L("ese mail no parece válido, probá de nuevo", "that email doesn't look valid, try again"), "err");
    }
    if (mensaje) txt(L("mensaje: (el del diagnóstico)", "message: (the one from the assessment)"), "dim");
    while (!mensaje) {
      const v = await pedir(L("mensaje: ", "message: "));
      if (v === null || id !== corrida) return 130;
      if (v.trim()) mensaje = v.trim(); else txt(L("contame algo, aunque sea una línea", "tell me something, even one line"), "err");
    }
    const espera = txt(L("enviando…", "sending…"), "dim");
    try {
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ "form-name": "contacto", "empresa-web": "", nombre, email: mail, mensaje }).toString(),
      });
      espera.remove();
      if (!res.ok) throw new Error(res.status);
      txt(L(`✓ enviado. te respondo pronto a ${mail}`, `✓ sent. I'll reply soon to ${mail}`), "ok");
      return 0;
    } catch (err) {
      espera.remove();
      txt(L("✗ no se pudo enviar. probá de nuevo en un rato.", "✗ couldn't send it. please try again later."), "err");
      return 1;
    }
  }

  /* ============================ ERRORES ============================ */
  const registro = []; // errores.log
  let erroresSeguidos = 0;
  function distancia(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  // ¿se parece a algún comando o archivo de acá?
  function parecido(cmd) {
    const aqui = resolver("").nodo.hijos;
    if (aqui[cmd]) return { ejec: "./" + cmd, dir: "cd " + cmd, enlace: "open " + cmd }[aqui[cmd].tipo] || "cat " + cmd;
    let mejor = null, min = Infinity;
    for (const n of new Set([...NOMBRES.es, ...NOMBRES.en])) {
      const dd = distancia(cmd, n);
      if (dd < min) { min = dd; mejor = n; }
    }
    return min <= (cmd.length <= 4 ? 1 : 2) ? mejor : null;
  }
  const PREGUNTA = /[?¿]|^(hola|buenas|hello|hi|hey|que|qué|como|cómo|cuanto|cuánto|cuando|cuándo|donde|dónde|por que|por qué|hac[eé]s|ten[eé]s|pod[eé]s|sab[eé]s|trabaj|cobr|what|how|who|can|do|does|are|is)\b/i;
  async function noEncontrado(texto, cmd, id) {
    if (PREGUNTA.test(texto) || texto.split(/\s+/).length >= 3) {
      txt(L("no es un comando, pero se lo pregunto a Monstruito…", "not a command, but I'll ask Monstruito…"), "dim");
      return CMDS.preguntar([], id, texto);
    }
    txt(`zsh: ${L("comando no encontrado", "command not found")}: ${cmd}`, "err");
    const sug = parecido(cmd);
    if (!sug) return 127;
    const v = await pedir(L(`¿quisiste decir ${sug}? [s/n] `, `did you mean ${sug}? [y/n] `), { opciones: [[L("sí", "yes"), "s"], ["no", "n"]] });
    if (v === null || id !== corrida || !SI.test(v.trim())) return 127;
    const nuevo = sug.includes(" ") || sug.startsWith("./") ? sug : [sug, ...texto.split(/\s+/).slice(1)].join(" ");
    eco(nuevo);
    return despachar(nuevo, id);
  }

  /* ============================ EJECUTAR ============================ */
  let corrida = 0;
  let verDesde = null; // si un comando lo marca, la pantalla queda en esa línea en vez de bajar al final
  const historial = [];
  let posHist = 0;

  async function despachar(texto, id) {
    const partes = texto.split(/\s+/);
    const cmd = partes[0].toLowerCase();
    const args = partes.slice(1);
    const resto = texto.slice(partes[0].length).trim();
    // programas: ./contacto.sh
    if (cmd.startsWith("./") || cmd.startsWith("~/")) {
      const r = resolver(partes[0]);
      if (r.error) { txt(`zsh: ${L("no existe el archivo o el directorio", "no such file or directory")}: ${partes[0]}`, "err"); return 127; }
      if (r.nodo.tipo === "ejec") return r.nodo.correr(id);
      txt(`zsh: ${L("permiso denegado", "permission denied")}: ${partes[0]}`, "err");
      return 126;
    }
    if (cmd === "sudo") {
      if (/^(contratar|hire)\b/i.test(resto)) { txt(L("[sudo] permiso concedido ✓ abriendo contacto…", "[sudo] permission granted ✓ opening contact…"), "ok"); return contacto(id); }
      return aprobacion(id, texto);
    }
    if (["rm", "rmdir", "del", "format", "mkfs", "shutdown", "reboot", "borrar", "delete", "drop", "erase"].includes(cmd)) return aprobacion(id, texto);
    if (texto.replace(/\s/g, "").toLowerCase() === "↑↑↓↓←→←→ba") return CMDS.piloto([], id);
    const fn = CMDS[ALIAS[cmd] || cmd];
    if (fn) return (await fn(args, id, resto)) ?? 0;
    return noEncontrado(texto, cmd, id);
  }

  async function ejecutar(texto, { conEco = true } = {}) {
    texto = texto.trim();
    if (pendiente) pendiente.fin(null);
    if (conEco) eco(texto);
    if (!texto) return;
    historial.push(texto);
    posHist = historial.length;
    const id = ++corrida;
    let codigo;
    try { codigo = await despachar(texto, id); } catch (e) { txt(String(e.message || e), "err"); codigo = 1; }
    if (id !== corrida) return; // otro comando lo cortó
    ultimo = codigo || 0;
    if (ultimo && ultimo !== 130) {
      registro.push({ hora: new Date().toLocaleTimeString(L("es-AR", "en-US"), { hour: "2-digit", minute: "2-digit" }), codigo: ultimo, cmd: texto });
      erroresSeguidos++;
      if (erroresSeguidos >= 3) {
        erroresSeguidos = 0;
        txt(L("📨 alerta: el visitante parece perdido → mostrando ayuda", "📨 alert: the visitor seems lost → showing help"), "warn");
        CMDS.help();
      }
    } else if (!ultimo) erroresSeguidos = 0;
    actualizarPrompt();
    if (verDesde) { pantalla.scrollTop = verDesde.offsetTop - 8; verDesde = null; } else bajar();
  }

  /* ============================ ARRANQUE ============================ */
  function arranque() {
    salida.innerHTML = "";
    const fecha = new Date().toLocaleString(L("es-AR", "en-US"), { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    txt(L(`Último acceso: ${fecha} en ttys000`, `Last login: ${fecha} on ttys000`), "dim");
    eco("neofetch"); CMDS.neofetch();
    eco(`cat ${FS.N.serv}`); verServicios();
    eco(`ls ${FS.N.proy}`); CMDS.ls([FS.N.proy]);
    out(`${L("escribí", "type")} ${f("help", "help")} ${L("para ver los comandos, tocá un archivo, o preguntame algo como en un chat:", "to see the commands, tap a file, or ask me something like in a chat:")} <span class="acc">${L("«¿hacés bots para WhatsApp?»", "“do you build WhatsApp bots?”")}</span>`, "dim").style.marginTop = "12px";
    actualizarPrompt();
    pantalla.scrollTop = 0;
  }

  /* ============================ ATAJOS ============================ */
  function pintarAtajos(lista) {
    const N = FS.N;
    lista = lista || [
      { t: "help", cmd: "help" }, { t: "ls", cmd: "ls" }, { t: "cd ..", cmd: "cd .." },
      { t: N.proy, cmd: `ls ${N.proy}` }, { t: "cv", cmd: "cv" }, { t: "./" + N.cont, cmd: "./" + N.cont },
      { t: L("preguntar…", "ask…"), poner: L("preguntar ", "ask ") }, { t: "???", cmd: "???" },
    ];
    $(".atajos").innerHTML = lista.map(a => `<button type="button" ${a.resp ? `data-resp="${esc(a.resp)}"` : a.poner ? `data-poner="${esc(a.poner)}"` : `data-run="${esc(a.cmd)}"`}>${esc(a.t)}</button>`).join("");
  }

  /* ============================ EVENTOS ============================ */
  document.addEventListener("click", (e) => {
    const r = e.target.closest("[data-resp]");
    if (r) { if (pendiente) responder(r.dataset.resp); return; }
    const p = e.target.closest("[data-poner]");
    if (p) { input.value = p.dataset.poner; input.focus(); return; }
    const b = e.target.closest("[data-run]");
    if (b) { ejecutar(b.dataset.run); if (!esTactil) input.focus({ preventScroll: true }); return; }
    // tocar la pantalla vacía pone el foco en la línea de comandos (en compu)
    if (!esTactil && e.target.closest(".pantalla") && !getSelection().toString() && !e.target.closest("a, button, input")) input.focus({ preventScroll: true });
  });

  activa.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value;
    input.value = "";
    if (pendiente) return responder(v);
    ejecutar(v);
  });

  input.addEventListener("keydown", (e) => {
    const ctrl = e.ctrlKey || e.metaKey;
    if (e.key === "Tab") {
      e.preventDefault();
      completar();
    } else if (e.key === "ArrowUp" && historial.length && !pendiente) {
      e.preventDefault();
      posHist = Math.max(0, posHist - 1);
      input.value = historial[posHist];
    } else if (e.key === "ArrowDown" && historial.length && !pendiente) {
      e.preventDefault();
      posHist = Math.min(historial.length, posHist + 1);
      input.value = historial[posHist] || "";
    } else if (e.key === "Escape" || (ctrl && e.key.toLowerCase() === "c" && input.selectionStart === input.selectionEnd)) {
      e.preventDefault();
      corrida++;
      if (pendiente) pendiente.fin(null);
      out(`<span class="ps1">${ps1Html()}</span> ${esc(input.value)}^C`, "eco");
      input.value = "";
      ultimo = 130;
      actualizarPrompt();
    } else if (ctrl && e.key.toLowerCase() === "l") {
      e.preventDefault();
      salida.innerHTML = "";
    }
  });

  // Tab: completa comandos y nombres de archivo
  function completar() {
    const v = input.value;
    const partes = v.split(/\s+/);
    let opciones, base;
    if (partes.length === 1) {
      base = "";
      const ejecs = Object.entries(resolver("").nodo.hijos).filter(([, n]) => n.tipo === "ejec").map(([k]) => "./" + k);
      opciones = [...NOMBRES[idioma], ...ejecs].filter(c => c.startsWith(partes[0].toLowerCase()));
    } else {
      const ultimoArg = partes[partes.length - 1];
      const corte = ultimoArg.lastIndexOf("/") + 1;
      const carpeta = ultimoArg.slice(0, corte);
      const r = resolver(carpeta || "");
      if (r.error || r.nodo.tipo !== "dir") return;
      base = partes.slice(0, -1).join(" ") + " " + carpeta;
      opciones = Object.entries(r.nodo.hijos).filter(([k]) => k.startsWith(ultimoArg.slice(corte)) && (!k.startsWith(".") || ultimoArg.slice(corte).startsWith(".")))
        .map(([k, n]) => k + (n.tipo === "dir" ? "/" : ""));
    }
    if (opciones.length === 1) input.value = base + opciones[0] + (opciones[0].endsWith("/") ? "" : " ");
    else if (opciones.length > 1) { out(opciones.map(o => `<span>${esc(o)}</span>`).join("  "), "dim"); }
  }

  // código Konami en cualquier lado → piloto automático
  const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];
  let konami = 0;
  addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    konami = k === KONAMI[konami] ? konami + 1 : (k === KONAMI[0] ? 1 : 0);
    if (konami === KONAMI.length) { konami = 0; input.value = ""; ejecutar("konami"); }
  });

  /* ============================ INICIO ============================ */
  document.documentElement.lang = idioma;
  pintarAtajos();
  pintarLogros();
  pintarBarra();
  arranque();
  if (!esTactil) input.focus({ preventScroll: true });
})();
