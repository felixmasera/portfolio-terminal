/* =========================================================
   OBJETOS DEL CUARTO
   - Caja de pizza → CONTACTO ("pedí tu automatización")
   - Game Boy      → CV en miniatura
   - Cómic         → caso de estudio en historieta
   - Compu vieja   → Monstruito, agente de chat
   ========================================================= */
(() => {
  "use strict";

  const R = window.Room;
  const { D, Sound, wait, esc } = R;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------------- overlay genérico ---------------- */
  let current = null; // { el, onKey, onClose }

  function openOverlay(html, { onKey, onClose } = {}) {
    const el = document.createElement("div");
    el.className = "ov";
    el.innerHTML = `<button class="ov-close" data-close>✕ CERRAR</button>${html}`;
    document.body.appendChild(el);
    el.addEventListener("click", (e) => {
      if (e.target === el || e.target.closest("[data-close]")) closeOverlay();
    });
    current = { el, onKey, onClose };
    return el;
  }
  async function closeOverlay() {
    if (!current) return;
    const { el, onClose } = current;
    current = null;
    if (onClose) onClose();
    Sound.back();
    el.classList.add("closing");
    setTimeout(() => el.remove(), 300);
    await R.unfocus();
  }
  addEventListener("keydown", (e) => {
    if (!current) return;
    if (e.key === "Escape") { e.preventDefault(); closeOverlay(); return; }
    if (current.onKey) current.onKey(e);
  });

  /* ---------------- PIZZA → contacto ---------------- */
  let pizzaBusy = false;
  $("#pizza-hit").addEventListener("click", async () => {
    if (R.state !== "idle" || pizzaBusy) return;
    pizzaBusy = true;
    Sound.sample("pizza", .6);
    await wait(1000); // la consola arranca cuando termina el sonido de la caja
    pizzaBusy = false;
    await R.powerOn("contacto");
    const box = $("#pizza-box");
    if (box) box.classList.add("pulse");
  });

  /* ---------------- GAME BOY → CV ---------------- */
  function gbPages() {
    const skills = D.habilidades.flatMap(g => g.items).sort((a, b) => b.nivel - a.nivel).slice(0, 6);
    const c = D.contacto;
    return [
      `<h4>${esc(D.nombre.toUpperCase())}</h4>
       <p>${esc(D.rol)}</p>
       <p class="dim">${esc(D.ubicacion)}</p>
       <p>${esc(D.bio[0] || "")}</p>`,
      `<h4>EXPERIENCIA</h4>
       ${D.experiencia.slice(0, 3).map(x => `<p>${esc(x.puesto)}<br><span class="dim">${esc(x.lugar)} · ${esc(x.periodo)}</span></p>`).join("")}`,
      `<h4>HABILIDADES</h4>
       ${skills.map(s => `<p class="gb-skill">${esc(s.nombre)}<span class="gb-bar"><i style="width:${Math.max(0, Math.min(100, s.nivel))}%"></i></span></p>`).join("")}`,
      `<h4>CONTACTO</h4>
       <p>${c.email ? esc(c.email) : "Escribime con el sobre ✉ de abajo a la derecha"}</p>
       <p class="dim">${esc((c.linkedin || "").replace(/^https?:\/\/(www\.)?/, ""))}</p>
       <p>${c.cv ? "A: DESCARGAR CV" : "A: VER PORTFOLIO"}</p>`,
    ];
  }

  async function openGameBoy() {
    if (!(await R.focusOn({ x: 940, y: 632, w: 105, h: 85, fill: .75 }))) return;
    const pages = gbPages();
    let page = 0;
    const el = openOverlay(`
      <div class="gb" role="dialog" aria-label="CV en Game Boy">
        <div class="gb-top"><span>OFF · ON</span><span>${esc((D.gameboy && D.gameboy.titulo) || "CV.GB")}</span></div>
        <div class="gb-face">
          <div class="gb-face-top"><i class="on"></i>BATTERY</div>
          <div class="gb-screen" aria-live="polite">
            <div class="gb-page"></div>
            <div class="gb-pager"><span>&lt; &gt;</span><span class="gb-num"></span></div>
            <div class="gb-boot"><span>${esc((D.gameboy && D.gameboy.titulo) || "CV.GB")}</span></div>
          </div>
        </div>
        <div class="gb-brand">POCKET <small>CV</small></div>
        <div class="gb-controls">
          <div class="gb-dpad">
            <button class="u" data-gb="prev" aria-label="Arriba">▲</button>
            <button class="l" data-gb="prev" aria-label="Página anterior">◄</button>
            <button class="r" data-gb="next" aria-label="Página siguiente">►</button>
            <button class="d" data-gb="next" aria-label="Abajo">▼</button>
          </div>
          <div class="gb-ab">
            <div><button data-gb="b" aria-label="B: cerrar">B</button><span>CERRAR</span></div>
            <div><button data-gb="a" aria-label="A: abrir">A</button><span>ABRIR</span></div>
          </div>
          <div class="gb-ss">
            <div><button data-gb="prev" aria-label="Select"></button><span>SELECT</span></div>
            <div><button data-gb="next" aria-label="Start"></button><span>START</span></div>
          </div>
        </div>
      </div>`, {
      onKey: (e) => {
        const k = e.key.toLowerCase();
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); act("next"); }
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); act("prev"); }
        else if (k === "a" || e.key === "Enter") act("a");
        else if (k === "b") act("b");
      },
    });
    const show = () => {
      $(".gb-page", el).innerHTML = pages[page];
      $(".gb-num", el).textContent = `${page + 1}/${pages.length}`;
    };
    function act(a) {
      if (a === "next") { page = (page + 1) % pages.length; Sound.move(); show(); }
      else if (a === "prev") { page = (page - 1 + pages.length) % pages.length; Sound.move(); show(); }
      else if (a === "b") closeOverlay();
      else if (a === "a") {
        Sound.select();
        if (D.contacto.cv) window.open(D.contacto.cv, "_blank", "noopener");
        else { closeOverlay().then(() => R.powerOn("perfil")); }
      }
    }
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-gb]"); if (b) act(b.dataset.gb); });
    show();
    // arranque: el logo baja y suena el "ding"
    Sound.unlock();
    setTimeout(() => { Sound.coin(); }, 1250);
    setTimeout(() => { const boot = $(".gb-boot", el); if (boot) boot.remove(); }, 1900);
    $(".gb-ab [data-gb=a]", el).focus();
  }
  $("#gb-hit").addEventListener("click", openGameBoy);

  /* ---------------- CÓMIC → caso de estudio ---------------- */
  const COMIC_COLORS = ["#5ec8ff", "#ffd23f", "#7dff9a", "#ff8ad8", "#ff9a5a", "#b49cff"];
  // las fuentes de historieta solo hacen falta acá: se piden la primera vez que se abre
  function loadComicFonts() {
    if ($("#comic-fonts")) return;
    const l = document.createElement("link");
    l.id = "comic-fonts";
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:wght@700&display=swap";
    document.head.appendChild(l);
  }
  $("#comic-hit").addEventListener("pointerenter", loadComicFonts, { once: true }); // se adelanta al pasar el mouse

  async function openComic() {
    const h = D.historieta;
    if (!h || !h.vinetas) return;
    loadComicFonts();
    if (!(await R.focusOn({ x: 632, y: 602, w: 172, h: 112, fill: .75 }))) return;
    Sound.sample("comic", .35); // el archivo es fuerte: va al 35%
    const el = openOverlay(`
      <article class="comic" role="dialog" aria-label="Caso de estudio en historieta">
        <header class="comic-head"><span>CASO DE ESTUDIO · Nº 1</span><h2>${esc(h.titulo)}</h2></header>
        <div class="panels">
          ${h.vinetas.map((v, i) => `
            <section class="panel-c${/pow|boom|crash|bam/i.test(v.titulo) ? " boom" : ""}" style="--i:${i};--bg-c:${COMIC_COLORS[i % COMIC_COLORS.length]}">
              <span class="cap">${esc(v.titulo)}</span>
              <div class="ico" aria-hidden="true">${esc(v.icono || "")}</div>
              <p class="say">${esc(v.texto)}</p>
            </section>`).join("")}
        </div>
        <p class="comic-end">¿CONTINUARÁ…? <a href="#contacto" data-comic-contact>→ CONTACTO</a></p>
      </article>`);
    el.addEventListener("click", (e) => {
      if (!e.target.closest("[data-comic-contact]")) return;
      e.preventDefault();
      closeOverlay().then(() => R.powerOn("contacto"));
    });
  }
  $("#comic-hit").addEventListener("click", openComic);

  /* ---------------- MONSTRUITO ---------------- */
  const MONSTER = [
    "..g........g..", "..gg......gg..", "...pppppppp...", "..pppppppppp..",
    ".pppwwppwwppp.", ".pppwkppwkppp.", ".pppppppppppp.", ".pppddddddppp.",
    ".ppppdmmdpppp.", ".pppppppppppp.", "..pppppppppp..", "..pp..pp..pp..", "..pp..pp..pp..",
  ];
  const BLINK = MONSTER.map((r, j) => (j === 4 ? ".pppppppppppp." : j === 5 ? ".pppkkppkkppp." : r));
  const TALK = MONSTER.map((r, j) => (j === 7 ? ".pppddddddppp." : j === 8 ? ".ppppdmmdpppp." : j === 9 ? ".pppppddppppp." : r));
  const MPAL = { g: "#7dff9a", p: "#7b4dff", w: "#fff", k: "#111", d: "#2a0a3a", m: "#ff5f8a" };

  function monsterCanvas(scale) {
    const c = document.createElement("canvas");
    c.width = 14 * scale; c.height = 13 * scale;
    return c;
  }
  function paintMonster(c, scale, rows) {
    const x = c.getContext("2d");
    x.clearRect(0, 0, c.width, c.height);
    R.drawSprite(x, rows, MPAL, 0, 0, scale);
  }

  // mini Monstruito en la pantalla de la compu (parpadea solo)
  const mini = monsterCanvas(3);
  $(".mini-monster").appendChild(mini);
  paintMonster(mini, 3, MONSTER);
  setInterval(() => {
    paintMonster(mini, 3, BLINK);
    setTimeout(() => paintMonster(mini, 3, MONSTER), 160);
  }, 3200);

  // respuestas sin servidor: busca en data.js
  function localReply(q) {
    const t = q.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const has = (...w) => w.some(x => t.includes(x));
    const n = D.nombre;
    const proj = D.proyectos.find(p => t.includes(p.titulo.toLowerCase()));
    if (proj) return `${proj.titulo} (${proj.anio}): ${proj.descripcion || proj.resumen} Tecnologías: ${proj.tech.join(", ")}.`;
    if (has("hola", "buenas", "hey", "que tal")) return `¡Hola! ${D.agente.saludo}`;
    if (has("que haces", "quien", "sos", "a que se dedica", "rol", "trabajo de")) return `${n} se dedica a ${D.rol.charAt(0).toLowerCase() + D.rol.slice(1)} y vive en ${D.ubicacion}. ${D.bio[0] || ""}`;
    if (has("proyecto", "portfolio", "hiciste", "hizo", "trabajos")) return `Algunos proyectos de ${n}:\n` + D.proyectos.map(p => `• ${p.titulo}: ${p.resumen}`).join("\n") + `\nPreguntame por uno en particular.`;
    if (has("habilidad", "skill", "sabe", "tecnolog", "stack", "lenguaje")) return `Lo que mejor maneja: ` + D.habilidades.flatMap(g => g.items).sort((a, b) => b.nivel - a.nivel).slice(0, 6).map(s => s.nombre).join(", ") + ".";
    if (has("experiencia", "empresa", "trabajo", "estudi")) return D.experiencia.map(x => `• ${x.puesto} en ${x.lugar} (${x.periodo})`).join("\n");
    if (has("automatiz", "pizza", "bot")) return D.pizza ? `${D.pizza.titulo}: ${D.pizza.texto}` : `Dejale un mensaje con el botón ✉ de abajo a la derecha.`;
    if (has("contacto", "mail", "email", "linkedin", "github", "contratar", "hablar")) return (D.contacto.email ? `Podés escribirle a ${D.contacto.email}` : "Podés dejarle un mensaje con el botón ✉ de abajo a la derecha") + (D.contacto.linkedin ? ` o buscarlo en ${D.contacto.linkedin}` : "") + ". ¡Contesta rápido!";
    if (has("cv", "curriculum")) return `Tocá el Game Boy que está sobre la mesita: ahí está el CV en miniatura.`;
    if (has("secreto", "konami", "truco", "easter")) return `Mmm… dicen que si apretás ↑↑↓↓←→←→ B A pasa algo raro con la consola gris del piso. 👀`;
    if (has("gracias", "genial", "buenisimo")) return `¡De nada! Si querés seguir explorando, probá la máquina arcade. 🕹️`;
    return `No tengo esa info en mi memoria de 8 bits. Probá preguntarme por proyectos, habilidades, experiencia o contacto.`;
  }

  const agent = D.agente || { nombre: "MONSTRUITO", saludo: "¡Hola!" };
  let aiOnline = null; // null = no probado, true/false después del primer intento
  let aiLeft = null;     // preguntas a la IA que le quedan hoy a este visitante
  let aiLimited = false; // llegó al límite diario: responde con los datos locales
  let history = [];

  const fetchWithTimeout = (url, opts = {}, ms = 12000) => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    return fetch(url, { ...opts, signal: ctrl.signal }).finally(() => clearTimeout(t));
  };
  // chequeo barato (sin gastar IA): si la ruta existe responde 405 a un GET
  async function probeAI() {
    if (!agent.endpoint) return false;
    try {
      const r = await fetchWithTimeout(agent.endpoint, {}, 4000);
      return r.status === 405 || r.ok;
    } catch (e) { return false; }
  }
  async function askAI(messages) {
    if (aiOnline === false || aiLimited || !agent.endpoint) throw new Error("offline");
    const r = await fetchWithTimeout(agent.endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messages }),
    });
    const isJson = (r.headers.get("content-type") || "").includes("json");
    if (r.status === 429 && isJson && (await r.clone().json()).limit) { aiLimited = true; throw new Error("limite"); }
    if (!r.ok || !isJson) throw new Error("offline");
    const j = await r.json();
    if (!j.reply) throw new Error("offline");
    if (typeof j.quedan === "number") aiLeft = j.quedan;
    return j.reply;
  }

  async function openChat() {
    if (!(await R.focusOn({ x: 0, y: 332, w: 138, h: 140, fill: .75 }))) return;
    Sound.unlock();
    Sound.sample("teclado", .8);
    let talking = 0;
    const el = openOverlay(`
      <div class="term" role="dialog" aria-label="Chat con ${esc(agent.nombre)}">
        <div class="term-head"><span>${esc(agent.nombre)}.EXE</span><span class="term-mode">${aiOnline ? "● IA ONLINE" : aiOnline === false ? "MODO OFFLINE" : "CONECTANDO..."}</span></div>
        <div class="term-avatar"><b>${esc(agent.nombre)}</b></div>
        <div class="term-log" aria-live="polite"></div>
        <div class="term-chips">
          <button data-q="¿Qué hacés?">¿Qué hacés?</button>
          <button data-q="Contame de tus proyectos">Proyectos</button>
          <button data-q="¿Qué tecnologías usás?">Habilidades</button>
          <button data-q="¿Cómo te contacto?">Contacto</button>
        </div>
        <form class="term-form"><span>&gt;</span><input maxlength="400" placeholder="Escribí tu pregunta…" aria-label="Tu pregunta" autocomplete="off"><button type="submit">ENVIAR</button></form>
      </div>`, { onClose: () => clearInterval(blinkT) });

    const big = monsterCanvas(6);
    $(".term-avatar", el).prepend(big);
    paintMonster(big, 6, MONSTER);
    const blinkT = setInterval(() => {
      if (talking) { paintMonster(big, 6, Math.random() < .5 ? TALK : MONSTER); return; }
      paintMonster(big, 6, BLINK);
      setTimeout(() => paintMonster(big, 6, MONSTER), 150);
    }, 1600);
    const talkT = setInterval(() => { if (talking) paintMonster(big, 6, Math.random() < .5 ? TALK : MONSTER); }, 110);
    const prevClose = current.onClose;
    current.onClose = () => { prevClose(); clearInterval(talkT); };

    const log = $(".term-log", el);
    const input = $("input", el);
    const mode = $(".term-mode", el);
    const setMode = () => {
      mode.textContent = aiLimited ? "LÍMITE DE IA POR HOY"
        : aiOnline ? `● IA ONLINE${aiLeft !== null ? ` · QUEDAN ${aiLeft}` : ""}` : "MODO OFFLINE";
      mode.classList.toggle("online", !!aiOnline && !aiLimited);
    };
    if (aiOnline !== null) setMode();
    else probeAI().then(ok => { aiOnline = ok; setMode(); });

    function add(cls, text) {
      const m = document.createElement("div");
      m.className = `msg ${cls}`;
      m.textContent = text;
      log.appendChild(m);
      log.scrollTop = log.scrollHeight;
      return m;
    }
    async function typeOut(m, text, blips = true) {
      m.classList.remove("thinking");
      m.textContent = "";
      talking++;
      for (let i = 0; i < text.length; i++) {
        m.textContent += text[i];
        if (blips && i % 3 === 0) Sound.move();
        log.scrollTop = log.scrollHeight;
        await wait(text[i] === "\n" ? 60 : 16);
      }
      talking--;
    }

    async function ask(q, local = false) {
      q = q.trim();
      if (!q) return;
      add("me", q);
      history.push({ role: "user", content: q });
      history = history.slice(-10);
      const m = add("bot thinking", "");
      let reply;
      if (local) {
        await wait(350);
        reply = localReply(q);
      } else {
        try {
          reply = await askAI(history);
          aiOnline = true;
        } catch (e) {
          if (e.message === "limite") {
            reply = `Por hoy ya usamos todas las preguntas con IA, pero igual te respondo con lo que sé: ${localReply(q)}`;
          } else {
            aiOnline = false;
            reply = localReply(q);
          }
        }
      }
      setMode();
      history.push({ role: "assistant", content: reply });
      await typeOut(m, reply);
    }

    $(".term-form", el).addEventListener("submit", (e) => {
      e.preventDefault();
      const q = input.value;
      input.value = "";
      ask(q);
    });
    $(".term-chips", el).addEventListener("click", (e) => {
      const b = e.target.closest("[data-q]");
      if (b) ask(b.dataset.q, true); // los chips responden al instante con tus datos
    });

    // el saludo se escribe con el sonido del teclado viejo, sin los bips
    if (!history.length) typeOut(add("bot", ""), agent.saludo, false);
    else history.forEach(h => add(h.role === "user" ? "me" : "bot", h.content));
    input.focus();
  }
  $("#pc-hit").addEventListener("click", openChat);
})();
