/* =========================================================
   MIDNIGHT WARRIORS — jueguito de 30 segundos del arcade.
   Aparece una flecha: apretala (teclado o botones) antes de
   que se acabe la barrita. Aciertos = golpes y combos.
   El récord se guarda online (Netlify) o en el navegador.
   ========================================================= */
(() => {
  "use strict";

  const R = window.Room;
  const { D, Sound, wait, rand, pick, esc } = R;
  const $ = (s, el = document) => el.querySelector(s);
  const body = document.body;

  /* ---------------- sprites pixelados ---------------- */
  function drawSprite(ctx, rows, pal, x, y, s, flip = false) {
    const w = rows[0].length;
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = pal[row[i]];
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(flip ? x + (w - 1 - i) * s : x + i * s, y + j * s, s, s);
      }
    });
  }
  R.drawSprite = drawSprite; // lo usa también Monstruito

  const IDLE = [
    "....hhhh....", "...hhhhhh...", "...rrrrrr...", "...hhehhe...", "....hhhh....",
    "...bbbbbb...", "..bbbbbbbb..", ".gbbbbbbbbg.", ".g.bbkkbb.g.", "...bbkkbb...",
    "...pppppp...", "...pp..pp...", "...pp..pp...", "..ppp..ppp..", "..ss....ss..", "..ss....ss..",
  ];
  const PUNCH = [
    "....hhhh....", "...hhhhhh...", "...rrrrrr...", "...hhehhe...", "....hhhh....",
    "...bbbbbbbbg", "..bbbbbbbbbg", ".gbbbbbb....", "...bbkkbb...", "...bbkkbb...",
    "...pppppp...", "...pp..pp...", "...pp...pp..", "..ppp...ppp.", "..ss.....ss.", "..ss.....ss.",
  ];
  const KICK = [
    "....hhhh....", "...hhhhhh...", "...rrrrrr...", "...hhehhe...", "....hhhh....",
    "..gbbbbbb...", ".g.bbbbbbg..", "...bbbbbb.g.", "...bbkkbb...", "...bbkkbbpss",
    "...pppppppss", "...pp.......", "...pp.......", "..ppp.......", "..ss........", "..ss........",
  ];
  const P1 = { h: "#f2c08f", e: "#2a1a10", r: "#e0302a", b: "#f4f4f4", k: "#222", p: "#e8e8e8", g: "#e0302a", s: "#3a2418" };
  const ENEMIES = [
    { name: "NEON NINJA", h: "#9be0b0", e: "#ff2a2a", r: "#111", b: "#5b2bb8", k: "#ffd23f", p: "#3a1a80", g: "#111", s: "#111" },
    { name: "CHROME KID", h: "#d0d8e8", e: "#3ff3ff", r: "#3ff3ff", b: "#4a5068", k: "#3ff3ff", p: "#2a2e40", g: "#3ff3ff", s: "#111" },
    { name: "LAVA BOSS", h: "#ffb08a", e: "#000", r: "#ffd23f", b: "#c0301a", k: "#111", p: "#7a1a0a", g: "#ffd23f", s: "#2a0a04" },
  ];
  const flash = (pal) => Object.fromEntries(Object.keys(pal).map(k => [k, "#fff"]));

  /* ---------------- récord ---------------- */
  const endpoint = (D.arcade && D.arcade.endpoint) || "";
  let online = false;
  let record = null;
  let recordAt = 0; // cuándo se pidió el récord (para no repetir el pedido enseguida)

  async function loadRecord() {
    recordAt = Date.now();
    if (endpoint) {
      try {
        const r = await fetch(endpoint, { cache: "no-store" });
        if (r.ok && (r.headers.get("content-type") || "").includes("json")) {
          online = true;
          const j = await r.json();
          return j && j.puntos ? j : null;
        }
      } catch (e) {}
    }
    online = false;
    try { return JSON.parse(localStorage.getItem("arcade-record")); } catch (e) { return null; }
  }
  async function saveRecord(rec) {
    if (online) {
      try {
        const r = await fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(rec) });
        if (r.ok) return await r.json();
      } catch (e) {}
    }
    try { localStorage.setItem("arcade-record", JSON.stringify(rec)); } catch (e) {}
    return rec;
  }
  function paintAttractRecord() {
    let hi = $(".as-hi");
    if (!hi) {
      hi = document.createElement("div");
      hi.className = "as-hi";
      $("#arcade-screen").appendChild(hi);
    }
    hi.innerHTML = record
      ? `<span>HI ${record.puntos} ${esc(record.nombre)}${record.mensaje ? ` · "${esc(record.mensaje)}"` : ""}</span>`
      : `<span>HI 0 · ¡SÉ EL PRIMERO!</span>`;
  }
  const whenIdle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
  whenIdle(() => loadRecord().then(r => { record = r; paintAttractRecord(); }));

  /* ---------------- juego ---------------- */
  const W = 320, H = 180, S = 4, GROUND = 162;
  const DIRS = ["left", "up", "right", "down"];
  const KEYS = { ArrowLeft: "left", ArrowUp: "up", ArrowRight: "right", ArrowDown: "down", a: "left", w: "up", d: "right", s: "down" };

  let ov = null, cv = null, ctx = null, bg = null, raf = 0, last = 0, credits = 0;
  let g = null;

  function makeBackground() {
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const x = c.getContext("2d");
    const sky = x.createLinearGradient(0, 0, 0, GROUND);
    sky.addColorStop(0, "#0d0626"); sky.addColorStop(.6, "#3a1466"); sky.addColorStop(1, "#ff4f8a");
    x.fillStyle = sky; x.fillRect(0, 0, W, GROUND);
    x.fillStyle = "#ffe8b0"; x.beginPath(); x.arc(262, 34, 13, 0, Math.PI * 2); x.fill();
    let seed = 7;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let layer = 0; layer < 2; layer++) {
      for (let bx = -4; bx < W; bx += 14 + rnd() * 16) {
        const bw = 12 + rnd() * 20, bh = (layer ? 50 : 80) + rnd() * (layer ? 40 : 50);
        x.fillStyle = layer ? "#1a0b2e" : "#2a1450";
        x.fillRect(bx, GROUND - bh, bw, bh);
        for (let wy = GROUND - bh + 4; wy < GROUND - 6; wy += 6)
          for (let wx = bx + 2; wx < bx + bw - 2; wx += 4)
            if (rnd() < .3) { x.fillStyle = rnd() < .5 ? "#ff3fb4" : "#3ff3ff"; x.fillRect(wx, wy, 2, 2); }
      }
    }
    x.fillStyle = "#1a0d2a"; x.fillRect(0, GROUND, W, H - GROUND);
    x.fillStyle = "#3a1a5a";
    for (let i = 0; i < W; i += 16) x.fillRect(i, GROUND + 4 + (i / 16 % 2) * 6, 10, 2);
    x.fillStyle = "#ff3fb4"; x.fillRect(0, GROUND, W, 1);
    return c;
  }

  function newGame() {
    g = {
      phase: "title", t: 0, time: 30, score: 0, combo: 0, maxCombo: 0, php: 100, ehp: 100, enemy: 0, kos: 0,
      prompt: null, gap: .4, pAnim: "idle", pT: 0, eAnim: "idle", eT: 0, shake: 0, sparks: [], floats: [], banner: null,
    };
  }

  function banner(text, dur = 1, color = "#fff") { g.banner = { text, t: dur, color }; }
  function floatText(text, x, y, color = "#ffd23f") { g.floats.push({ text, x, y, t: .9, color }); }

  async function startFight() {
    if (g.phase !== "title" && g.phase !== "end") return;
    newGame();
    g.phase = "intro";
    credits++;
    $("#arcade-credits").textContent = String(credits).padStart(2, "0");
    Sound.coin();
    setPanel("pad");
    await wait(400);
    banner("ROUND 1", 1.1); Sound.say("Round one");
    await wait(1200);
    banner("FIGHT!", .8, "#ffd23f"); Sound.say("Fight!");
    await wait(600);
    if (g.phase === "intro") g.phase = "play";
  }

  function input(dir) {
    if (!g) return;
    if (g.phase === "title" || g.phase === "end") return;
    if (g.phase !== "play" || !g.prompt) return;
    if (dir === g.prompt.dir) hit(); else miss();
  }

  function hit() {
    const kick = g.prompt.dir === "up" || g.prompt.dir === "down";
    g.prompt = null; g.gap = .18;
    g.combo++; g.maxCombo = Math.max(g.maxCombo, g.combo);
    const pts = 100 + g.combo * 20;
    g.score += pts;
    g.ehp -= Math.round(rand(9, 15) + g.combo * .8);
    g.pAnim = kick ? "kick" : "punch"; g.pT = .2;
    g.eAnim = "hit"; g.eT = .22;
    for (let i = 0; i < 6; i++) g.sparks.push({ x: 200 + rand(-6, 10), y: 118 + rand(-14, 10), vx: rand(-60, 90), vy: rand(-90, 20), t: .35 });
    floatText("+" + pts, 214, 92);
    if (kick) { Sound.whoosh(); setTimeout(() => Sound.kick(), 60); } else Sound.punch();
    if (g.combo % 5 === 0) { Sound.special(); banner(`COMBO x${g.combo}!`, .8, "#3ff3ff"); g.shake = .25; }
    if (g.ehp <= 0) ko();
  }

  function miss() {
    g.prompt = null; g.gap = .45;
    g.combo = 0;
    g.php -= 10;
    g.eAnim = "punch"; g.eT = .25;
    g.pAnim = "hit"; g.pT = .25;
    g.shake = .2;
    Sound.whoosh(); setTimeout(() => Sound.punch(), 70);
    floatText("MISS", 96, 92, "#ff4040");
    if (g.php <= 0) end("ko");
  }

  async function ko() {
    g.phase = "ko"; g.kos++;
    g.score += 500;
    g.ehp = 0; g.eAnim = "down";
    Sound.ko(); Sound.say("K. O.");
    banner("K.O.!", 1.3, "#ffd23f"); g.shake = .4;
    floatText("+500", 210, 80, "#5dff8f");
    await wait(1500);
    if (g.phase !== "ko") return;
    g.enemy = (g.enemy + 1) % ENEMIES.length;
    g.ehp = 100; g.eAnim = "idle";
    banner(ENEMIES[g.enemy].name, .9, "#ff3fb4");
    g.phase = "play";
  }

  async function end(reason) {
    if (g.phase === "end") return;
    g.phase = "end"; g.prompt = null;
    banner(reason === "time" ? "TIME!" : "GAME OVER", 2, reason === "time" ? "#ffd23f" : "#ff4040");
    Sound.say(reason === "time" ? "Time!" : "Game over");
    if (reason !== "time") Sound.ko();
    await wait(1400);
    showResults();
  }

  function update(dt) {
    if (g.banner && (g.banner.t -= dt) <= 0) g.banner = null;
    g.floats = g.floats.filter(f => (f.t -= dt) > 0 && (f.y -= 24 * dt));
    g.sparks = g.sparks.filter(s => { s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 260 * dt; return s.t > 0; });
    if (g.shake > 0) g.shake -= dt;
    if ((g.pT -= dt) <= 0) g.pAnim = "idle";
    if (g.eAnim !== "down" && (g.eT -= dt) <= 0) g.eAnim = "idle";
    if (g.phase !== "play") return;

    g.time -= dt;
    if (g.time <= 0) { g.time = 0; end("time"); return; }
    if (!g.prompt) {
      if ((g.gap -= dt) <= 0) g.prompt = { dir: pick(DIRS), t: 0, dur: Math.max(.6, 1.3 - g.combo * .05) };
    } else if ((g.prompt.t += dt) >= g.prompt.dur) miss();
  }

  function arrow(x, y, dir, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate({ up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 }[dir]);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -size); ctx.lineTo(size * .9, 0); ctx.lineTo(size * .35, 0); ctx.lineTo(size * .35, size);
    ctx.lineTo(-size * .35, size); ctx.lineTo(-size * .35, 0); ctx.lineTo(-size * .9, 0); ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = "#000"; ctx.stroke();
    ctx.restore();
  }
  function text(t, x, y, size = 8, color = "#fff", align = "center") {
    ctx.font = `${size}px "Press Start 2P"`;
    ctx.textAlign = align;
    ctx.fillStyle = "#000";
    ctx.fillText(t, x + 1, y + 1);
    ctx.fillStyle = color;
    ctx.fillText(t, x, y);
  }
  function bar(x, y, w, v, color, rtl) {
    ctx.fillStyle = "#000"; ctx.fillRect(x - 1, y - 1, w + 2, 9);
    ctx.fillStyle = "#5a0d0d"; ctx.fillRect(x, y, w, 7);
    const fw = Math.max(0, w * v / 100);
    ctx.fillStyle = color; ctx.fillRect(rtl ? x + w - fw : x, y, fw, 7);
  }

  function draw() {
    ctx.save();
    if (g.shake > 0) ctx.translate(rand(-3, 3), rand(-2, 2));
    ctx.drawImage(bg, 0, 0);

    const e = ENEMIES[g.enemy];
    // jugador
    const pRows = g.pAnim === "punch" ? PUNCH : g.pAnim === "kick" ? KICK : IDLE;
    const px = 84 + (g.pAnim === "punch" || g.pAnim === "kick" ? 12 : 0) + (g.pAnim === "hit" ? -8 : 0);
    drawSprite(ctx, pRows, g.pAnim === "hit" && g.pT > .15 ? flash(P1) : P1, px, GROUND - 16 * S, S);
    // enemigo
    if (g.eAnim === "down") {
      ctx.save(); ctx.translate(232, GROUND - 4); ctx.rotate(Math.PI / 2);
      drawSprite(ctx, IDLE, e, -64, -24, S, true); ctx.restore();
    } else {
      const eRows = g.eAnim === "punch" ? PUNCH : IDLE;
      const ex = 188 + (g.eAnim === "hit" ? 8 : 0) - (g.eAnim === "punch" ? 12 : 0);
      drawSprite(ctx, eRows, g.eAnim === "hit" && g.eT > .14 ? flash(e) : e, ex, GROUND - 16 * S, S, true);
    }
    // chispas
    g.sparks.forEach(s => { ctx.fillStyle = s.t > .2 ? "#fff" : "#ffd23f"; ctx.fillRect(s.x, s.y, 3, 3); });
    ctx.restore();

    // HUD
    bar(10, 8, 120, g.php, "#ffd23f", false);
    bar(190, 8, 120, g.ehp, "#ffd23f", true);
    text("P1", 10, 28, 7, "#fff", "left");
    text(e.name, 310, 28, 7, "#ff3fb4", "right");
    text(String(Math.ceil(g.time)).padStart(2, "0"), 160, 20, 14, g.time < 6 ? "#ff4040" : "#fff");
    text(String(g.score).padStart(6, "0"), 160, 34, 7, "#3ff3ff");
    if (g.combo > 1) text(`${g.combo} HITS`, 14, 44, 8, "#ffd23f", "left");

    // flecha a apretar
    if (g.prompt) {
      const left = 1 - g.prompt.t / g.prompt.dur;
      arrow(160, 66, g.prompt.dir, 15, left < .3 ? "#ff4040" : "#ffd23f");
      ctx.fillStyle = "#000"; ctx.fillRect(129, 86, 62, 6);
      ctx.fillStyle = left < .3 ? "#ff4040" : "#5dff8f"; ctx.fillRect(130, 87, 60 * left, 4);
    }
    g.floats.forEach(f => text(f.text, f.x, f.y, 8, f.color));

    if (g.phase === "title") {
      ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(0, 0, W, H);
      text("MIDNIGHT WARRIORS", 160, 58, 12, "#ffb03a");
      text("30 SEGUNDOS", 160, 78, 8, "#fff");
      text("APRETA LA FLECHA QUE APARECE", 160, 100, 6, "#3ff3ff");
      if (record) {
        text(`RECORD ${record.puntos} - ${record.nombre}`, 160, 124, 7, "#5dff8f");
        if (record.mensaje) text(`"${record.mensaje.slice(0, 40)}"`, 160, 138, 6, "#e9e4ff");
      }
      if (Math.floor(performance.now() / 500) % 2) text("PRESS START", 160, 160, 9, "#ffd23f");
    }
    if (g.banner) {
      const sz = g.banner.text.length > 9 ? 14 : 22;
      text(g.banner.text, 160, 118, sz, g.banner.color);
    }
  }

  function frame(now) {
    if (!g || !ov) return;
    const dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now;
    update(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }

  /* ---------------- panel de abajo: botones / resultados ---------------- */
  function setPanel(kind) {
    const p = $(".ag-panel", ov);
    if (kind === "pad") {
      p.innerHTML = `
        <div class="ag-pad">
          <button data-dir="left" aria-label="Izquierda">◄</button>
          <button data-dir="up" aria-label="Arriba">▲</button>
          <button data-dir="down" aria-label="Abajo">▼</button>
          <button data-dir="right" aria-label="Derecha">►</button>
        </div>
        <p class="ag-help">Teclado: flechas o W A S D · ESC para salir</p>`;
    } else if (kind === "title") {
      p.innerHTML = `
        <div class="ag-btns"><button class="btn primary" data-act="start">► START</button><button class="btn" data-act="exit">SALIR</button></div>
        <p class="ag-help">${online ? "Récord online" : "Récord guardado en este navegador"} · ENTER para empezar</p>`;
    }
  }

  function showResults() {
    const p = $(".ag-panel", ov);
    const beat = !record || g.score > record.puntos;
    p.innerHTML = `
      <p class="contact-pre" style="margin:10px 0 4px">PUNTAJE: ${g.score} · COMBO MAX: ${g.maxCombo} · K.O.: ${g.kos}</p>
      <p class="ag-help">${record ? `RÉCORD: ${record.puntos} de ${esc(record.nombre)}` : "Todavía no hay récord"}</p>
      ${beat && g.score > 0 ? `
        <form class="ag-form" id="ag-form">
          <label for="ag-name">¡NUEVO RÉCORD! TU NOMBRE</label>
          <input id="ag-name" maxlength="10" required autocomplete="off" placeholder="AAA">
          <label for="ag-msg">DEJÁ UN MENSAJE PARA EL PRÓXIMO</label>
          <input id="ag-msg" maxlength="60" autocomplete="off" placeholder="¡A ver si me ganás!">
          <div class="ag-btns"><button class="btn primary" type="submit">GUARDAR RÉCORD</button></div>
        </form>` : ""}
      <div class="ag-btns"><button class="btn${beat && g.score > 0 ? "" : " primary"}" data-act="again">JUGAR DE NUEVO</button><button class="btn" data-act="exit">SALIR</button></div>`;
    const form = $("#ag-form", p);
    if (form) {
      $("#ag-name", p).focus();
      form.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const rec = {
          nombre: $("#ag-name", p).value.trim().toUpperCase().slice(0, 10) || "ANON",
          mensaje: $("#ag-msg", p).value.trim().slice(0, 60),
          puntos: g.score,
        };
        form.querySelector("button").disabled = true;
        record = await saveRecord(rec);
        paintAttractRecord();
        Sound.secret();
        form.outerHTML = `<p class="contact-pre" style="color:var(--green)">¡RÉCORD GUARDADO! ★</p>`;
      });
    } else {
      $("[data-act=again]", p).focus();
    }
  }

  /* ---------------- abrir / cerrar ---------------- */
  async function open() {
    if (R.state !== "idle") return;
    Sound.unlock();
    body.classList.add("arcade-playing");
    R.buttons.forEach(b => b.classList.remove("on"));
    const ok = await R.focusOn({ x: 1075, y: 20, w: 185, h: 300, fill: .85 });
    if (!ok) { body.classList.remove("arcade-playing"); return; }

    if (Date.now() - recordAt > 60000) record = await loadRecord();
    await document.fonts.load('8px "Press Start 2P"').catch(() => {});
    ov = document.createElement("div");
    ov.className = "ov";
    ov.innerHTML = `
      <button class="ov-close" data-act="exit">✕ SALIR</button>
      <div class="ag" role="dialog" aria-label="Jueguito Midnight Warriors">
        <div class="ag-marquee">MIDNIGHT WARRIORS</div>
        <div class="ag-screen"><canvas width="${W}" height="${H}"></canvas></div>
        <div class="ag-panel"></div>
      </div>`;
    document.body.appendChild(ov);
    cv = $("canvas", ov);
    ctx = cv.getContext("2d");
    bg = bg || makeBackground();
    newGame();
    setPanel("title");
    $("[data-act=start]", ov).focus();

    ov.addEventListener("click", (e) => {
      const b = e.target.closest("[data-dir],[data-act]");
      if (!b) return;
      if (b.dataset.dir) input(b.dataset.dir);
      else if (b.dataset.act === "start" || b.dataset.act === "again") startFight();
      else if (b.dataset.act === "exit") close();
    });
    // en pantallas táctiles, que responda al toque sin esperar el click
    ov.addEventListener("pointerdown", (e) => {
      const b = e.target.closest("[data-dir]");
      if (b && e.pointerType !== "mouse") { e.preventDefault(); input(b.dataset.dir); }
    });
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  async function close() {
    if (!ov) return;
    cancelAnimationFrame(raf);
    if (window.speechSynthesis) speechSynthesis.cancel();
    const el = ov;
    ov = null; g = null;
    el.classList.add("closing");
    setTimeout(() => el.remove(), 300);
    body.classList.remove("arcade-playing");
    await R.unfocus();
  }

  addEventListener("keydown", (e) => {
    if (!ov || !g) return;
    if (e.target.tagName === "INPUT") { if (e.key === "Escape") close(); return; }
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (KEYS[k] && g.phase !== "title" && g.phase !== "end") {
      e.preventDefault();
      input(KEYS[k]);
      const btn = $(`[data-dir=${KEYS[k]}]`, ov);
      if (btn) { btn.classList.add("press"); setTimeout(() => btn.classList.remove("press"), 90); }
    }
  });

  $("#arcade-hit").addEventListener("click", open);
})();
