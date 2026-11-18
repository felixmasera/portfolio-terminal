(() => {
  "use strict";

  const D = window.PORTFOLIO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const body = document.body;
  const scene = $("#scene");
  const os = $("#os");
  const modal = $("#modal");

  // Medidas de la imagen y del tele dentro de ella (px de la imagen original)
  const IMG = { w: 1280, h: 720 };
  const TV = { x: 585, y: 254, w: 174, h: 122 };
  const FOCUS = { x: 610, y: 420 }; // punto que queremos ver en pantallas angostas (consola + tele)

  let state = "idle"; // idle | booting | os | closing
  let mouse = { x: 0, y: 0 };
  let panX = 0;
  let isDay = false; // lo actualiza updateSky() según la hora
  let weather = { kind: "clear", amount: 0 }; // lo actualiza el clima real (más abajo)

  /* ============================ SONIDO ============================ */
  const Sound = (() => {
    let ctx = null;
    let muted = false;
    try { muted = localStorage.getItem("muted") === "1"; } catch (e) {}

    const ensure = () => {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === "suspended") ctx.resume();
      return ctx;
    };
    const out = (vol) => {
      const g = ctx.createGain();
      g.gain.value = vol;
      g.connect(ctx.destination);
      return g;
    };
    const tone = (freq, at, dur, { type = "square", vol = .06, to = null, attack = .005 } = {}) => {
      if (muted || !ensure()) return;
      const t = ctx.currentTime + at;
      const o = ctx.createOscillator();
      const g = out(0);
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g);
      o.start(t);
      o.stop(t + dur + .05);
    };
    const noise = (at, dur, vol = .05, freq = 1800, type = "bandpass", freqTo = null) => {
      if (muted || !ensure()) return;
      const t = ctx.currentTime + at;
      const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(freq, t);
      if (freqTo) f.frequency.exponentialRampToValueAtTime(freqTo, t + dur);
      const g = out(0);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      src.connect(f).connect(g);
      src.start(t);
    };

    // --- sonidos grabados (assets/audio) ---
    const SAMPLES = { lluvia: "assets/audio/lluvia.mp3", comic: "assets/audio/comic.mp3", pizza: "assets/audio/pizza.mp3", teclado: "assets/audio/teclado.mp3", pagina: "assets/audio/comic_pagina.mp3" };
    const buffers = {};
    const loadSample = (name) => {
      if (!buffers[name]) {
        buffers[name] = fetch(SAMPLES[name])
          .then(r => r.arrayBuffer())
          .then(b => ctx.decodeAudioData(b))
          .catch(() => null);
      }
      return buffers[name];
    };
    const sample = async (name, vol = 1) => {
      if (muted || !ctx || !ensure()) return; // antes del primer click el navegador no deja sonar
      const buf = await loadSample(name);
      if (!buf || muted) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(out(vol));
      src.start();
    };

    // lluvia de fondo: loop continuo; se baja cuando estás "dentro del tele"
    const RAIN_VOL = .12; // muy de fondo
    let rainGain = null;
    let rainLevel = 1;
    let rainAmount = 0; // 0 = no llueve · 1 = tormenta (lo define el clima real)
    const setRain = (fade = 2) => {
      if (!rainGain) return;
      const t = ctx.currentTime;
      rainGain.gain.cancelScheduledValues(t);
      rainGain.gain.setValueAtTime(rainGain.gain.value, t);
      const vol = rainAmount > 0 ? RAIN_VOL * (.6 + .4 * rainAmount) : 0;
      rainGain.gain.linearRampToValueAtTime(muted ? 0 : vol * rainLevel, t + fade);
    };
    // el loop de lluvia se descarga y arranca recién cuando llueve (si no, ni se baja el archivo)
    let rainSrc = null;
    const startRainLoop = async () => {
      if (rainSrc || !rainGain || rainAmount <= 0) return;
      rainSrc = "cargando";
      const buf = await loadSample("lluvia");
      if (!buf) { rainSrc = null; return; }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      // filtro: suena apagada, como escuchada a través del vidrio de la ventana
      const glass = ctx.createBiquadFilter();
      glass.type = "lowpass";
      glass.frequency.value = 1800;
      src.connect(glass).connect(rainGain);
      src.start();
      rainSrc = src;
      setRain(3);
    };
    const startAmbience = () => {
      if (rainGain || !ensure()) return;
      rainGain = out(0);
      startRainLoop();
    };

    return {
      get muted() { return muted; },
      toggle() {
        muted = !muted;
        try { localStorage.setItem("muted", muted ? "1" : "0"); } catch (e) {}
        setRain(.3);
        return muted;
      },
      unlock: ensure,
      sample,
      ambience: startAmbience,
      rainLevel(level) { rainLevel = level; setRain(1.2); },
      rainAmount(amount) { rainAmount = amount; setRain(3); startRainLoop(); },
      thunder(vol = 1) { // trueno lejano después de un relámpago
        if (!ctx || muted) return;
        noise(0, 2.4, .22 * vol, 260, "lowpass", 60);
        tone(48, .05, 1.8, { type: "sine", vol: .16 * vol, to: 30, attack: .08 });
      },
      click() { noise(0, .05, .25, 3000); tone(90, 0, .08, { type: "sine", vol: .2 }); },
      move() { tone(660, 0, .05, { vol: .035 }); },
      select() { tone(520, 0, .07, { vol: .05 }); tone(1040, .06, .1, { vol: .05 }); },
      back() { tone(440, 0, .07, { vol: .045 }); tone(330, .06, .09, { vol: .045 }); },
      boot() {
        noise(.02, .8, .06, 1400); // estática del tubo
        tone(55, 0, .4, { type: "sine", vol: .22, to: 40 }); // "thump" del encendido
        // campanita de arranque: corta y sin zumbidos sostenidos (antes sonaba a bocina)
        [[220, 0], [277.2, .03], [329.6, .06], [440, .09]].forEach(([f, d]) =>
          tone(f, .9 + d, 1.3, { type: "sine", vol: .045, attack: .04 }));
        [880, 1318.5, 1760, 2637].forEach((f, i) =>
          tone(f, 1.05 + i * .09, .7, { type: "triangle", vol: .02 }));
      },
      off() { tone(800, 0, .45, { type: "sine", vol: .08, to: 60 }); noise(0, .25, .05, 600); },

      // --- máquina arcade (sonidos de juego de pelea) ---
      coin() { tone(988, 0, .08, { vol: .06 }); tone(1319, .08, .35, { vol: .06 }); },
      whoosh() { noise(0, .14, .18, 2500, "bandpass", 500); },
      punch() {
        noise(.03, .09, .5, 1400, "lowpass", 300);
        tone(170, .03, .12, { type: "sine", vol: .45, to: 50 });
      },
      kick() {
        noise(0, .1, .18, 3000, "bandpass", 700);
        noise(.08, .14, .6, 1000, "lowpass", 200);
        tone(120, .08, .2, { type: "sine", vol: .55, to: 35 });
      },
      special() {
        tone(220, 0, .5, { type: "sawtooth", vol: .05, to: 880, attack: .3 });
        noise(.45, .35, .4, 2200, "lowpass", 150);
        tone(90, .45, .5, { type: "sine", vol: .42, to: 30 });
      },
      ko() {
        noise(0, .6, .45, 1600, "lowpass", 80);
        tone(70, 0, 1, { type: "sine", vol: .45, to: 25 });
        [523, 440, 349, 262].forEach((f, i) => tone(f, .7 + i * .16, .22, { vol: .05 }));
      },
      secret() { // jingle del código secreto
        [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * .09, .16, { vol: .05 }));
        tone(1568, .7, .9, { type: "triangle", vol: .05 });
      },
      buzz() { // chisporroteo de la lámpara (solo si el audio ya está habilitado)
        if (!ctx || muted) return;
        noise(0, .04, .03, 2500, "bandpass"); // chispa seca, sin zumbido grave
      },
      // locutor estilo arcade usando la voz del navegador
      say(text) {
        if (muted || !("speechSynthesis" in window)) return;
        try {
          speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          const v = speechSynthesis.getVoices().find(v => /^en/i.test(v.lang) && /male|david|daniel|fred|alex/i.test(v.name))
            || speechSynthesis.getVoices().find(v => /^en/i.test(v.lang));
          if (v) u.voice = v;
          u.lang = "en-US"; u.pitch = .2; u.rate = .8; u.volume = 1;
          speechSynthesis.speak(u);
        } catch (e) {}
      },
    };
  })();

  /* ============================ CÁMARA ============================ */
  function coverScale() {
    return Math.max(innerWidth / IMG.w, innerHeight / IMG.h);
  }
  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }

  function idleTransform() {
    const s = coverScale() * 1.04; // un poco de margen para el parallax
    const W = IMG.w * s, H = IMG.h * s;
    const baseX = innerWidth / 2 - FOCUS.x * s + mouse.x * -14;
    // en celular se puede deslizar el cuarto de costado (panX)
    const x = clamp(baseX + panX, innerWidth - W, 0);
    panX = x - baseX;
    const y = clamp(innerHeight / 2 - FOCUS.y * s + mouse.y * -10, innerHeight - H, 0);
    return `translate(${x}px, ${y}px) scale(${s})`;
  }
  function zoomTransform() {
    const s = Math.max(innerWidth / TV.w, innerHeight / TV.h) * 1.04;
    const x = innerWidth / 2 - (TV.x + TV.w / 2) * s;
    const y = innerHeight / 2 - (TV.y + TV.h / 2) * s;
    return `translate(${x}px, ${y}px) scale(${s})`;
  }
  // encuadra un objeto del cuarto (para la compu, el Game Boy, el arcade…)
  let focusRect = null;
  function rectTransform(r) {
    const s = Math.max(coverScale(), Math.min(innerWidth * r.fill / r.w, innerHeight * r.fill / r.h));
    // centrado en el objeto, pero sin mostrar lo que hay fuera de la foto (objetos pegados al borde)
    const x = clamp(innerWidth / 2 - (r.x + r.w / 2) * s, innerWidth - IMG.w * s, 0);
    const y = clamp(innerHeight / 2 - (r.y + r.h / 2) * s, innerHeight - IMG.h * s, 0);
    return `translate(${x}px, ${y}px) scale(${s})`;
  }
  function applyCamera() {
    scene.style.transform = state === "idle" ? idleTransform()
      : state === "focus" ? rectTransform(focusRect)
      : zoomTransform();
  }

  addEventListener("resize", () => {
    scene.classList.add("instant");
    applyCamera();
    requestAnimationFrame(() => scene.classList.remove("instant"));
  });
  addEventListener("pointermove", (e) => {
    if (state !== "idle" || e.pointerType !== "mouse") return;
    mouse.x = e.clientX / innerWidth - .5;
    mouse.y = e.clientY / innerHeight - .5;
    applyCamera();
  });

  // deslizar el cuarto con el dedo
  let drag = null;
  let dragged = false;
  const vp = $("#viewport");
  vp.addEventListener("pointerdown", (e) => {
    if (state !== "idle" || e.pointerType === "mouse") return;
    drag = { x: e.clientX, pan: panX };
    dragged = false;
  });
  addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 8) dragged = true;
    if (!dragged) return;
    panX = drag.pan + dx;
    scene.classList.add("instant");
    applyCamera();
  });
  addEventListener("pointerup", () => {
    drag = null;
    scene.classList.remove("instant");
  });
  // si fue un deslizamiento, que no cuente como click
  vp.addEventListener("click", (e) => {
    if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; }
  }, true);
  vp.style.touchAction = "pan-y";

  /* ============================ ENCENDER / APAGAR ============================ */
  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  // El zoom al tele se ve siempre, aunque el sistema tenga las animaciones desactivadas (pedido).
  // Para volver a respetar esa preferencia: matchMedia("(prefers-reduced-motion: reduce)").matches
  const reducedMotion = () => false;

  // Velocidad de las animaciones del nene y de la tele (página, reacción, jugando, encendido y zoom).
  // 1 = los tiempos originales · menos de 1 = más lento (0.65 ≈ 1,5 veces más lento).
  const ANIM_SPEED = 0.65;

  /* ---------- el nene: sprites apilados sobre el fondo ---------- */
  // con nene: false en data.js el cuarto queda vacío (no se cargan ni se animan los sprites)
  const conNene = D.nene !== false;
  const KID_FRAMES = conNene ? ["page_1", "page_2", "page_3", "page_4", "page_5", "play_1", "play_2", "play_3", "play_4"] : [];
  const kid = $("#kid");
  if (conNene) kid.src = "assets/sprites/page_1.webp?v=3";
  else kid.remove();
  // luz de la tele: sale de la pantalla y se derrama por el cuarto (puf, piso, mueble y el nene)
  const kidGlow = $("#tv-light");
  const kidImgs = {};
  let kidReady = false;

  function setKid(name) {
    const im = kidImgs[name];
    if (!kidReady || !im) return;
    kid.src = im.src;
  }

  // precarga de los 9 cuadros antes de animar, así no parpadea
  Promise.all(KID_FRAMES.map(name => new Promise(res => {
    const im = new Image();
    kidImgs[name] = im;
    // decode() deja la imagen lista para pintar; si el navegador lo demora, alcanza con que haya cargado
    im.onload = () => Promise.race([im.decode ? im.decode() : null, new Promise(r => setTimeout(r, 400))]).then(res, res);
    im.onerror = res;
    im.src = `assets/sprites/${name}.webp?v=3`; // ?v: versión de los sprites (subila si los cambiás)
  }))).then(() => {
    kidReady = true;
    if (state === "idle" || state === "focus") { setKid("page_1"); schedulePage(); }
  });

  // leyendo: cada 5 a 8 s pasa la página (page_1→5→1 a 8 fps) con sonido
  let pageCall = null, pageTl = null;
  function schedulePage() {
    stopPage();
    if (!conNene) return; // sin nene no hay páginas que pasar (ni sonido)
    pageCall = gsap.delayedCall(gsap.utils.random(5, 8), turnPage);
  }
  function turnPage() {
    if (state !== "idle") return schedulePage();
    Sound.sample("pagina", .3);
    pageTl = gsap.timeline({ onComplete: schedulePage }).timeScale(ANIM_SPEED);
    ["page_2", "page_3", "page_4", "page_5", "page_1"].forEach((n, i) => pageTl.call(setKid, [n], (i + 1) * .125));
  }
  function stopPage() {
    if (pageCall) pageCall.kill();
    if (pageTl) pageTl.kill();
    pageCall = pageTl = null;
  }

  // jugando: alterna play_3 / play_4 a 6 fps
  let playTween = null;
  function playLoop(on) {
    if (playTween) { playTween.kill(); playTween = null; }
    if (!on) return;
    let f = 3;
    playTween = gsap.to({}, { duration: 1 / 6 / ANIM_SPEED, repeat: -1, onRepeat: () => { f = f === 3 ? 4 : 3; setKid(`play_${f}`); } });
  }

  // luz de la tele en el cuarto: sube a 0.5 y titila suave
  let glowTween = null;
  function kidGlowOn() {
    if (glowTween) glowTween.kill();
    glowTween = gsap.timeline()
      .to(kidGlow, { opacity: .5, duration: .3 })
      .to(kidGlow, { opacity: "random(0.3, 0.5)", duration: "random(0.08, 0.3)", ease: "sine.inOut", repeat: -1, repeatRefresh: true });
  }
  function kidGlowOff() {
    if (glowTween) glowTween.kill();
    glowTween = gsap.to(kidGlow, { opacity: 0, duration: .4 });
  }

  /* ---------- cámara con GSAP ---------- */
  const parseCam = (t) => {
    const m = /translate\(([-\d.e]+)px, ([-\d.e]+)px\) scale\(([\d.e]+)\)/.exec(t || "");
    return m ? { x: +m[1], y: +m[2], s: +m[3] } : { x: 0, y: 0, s: 1 };
  };
  function tweenCamera(toTransform, duration) {
    const cam = parseCam(scene.style.transform);
    const to = parseCam(toTransform);
    scene.classList.add("instant");
    return gsap.to(cam, {
      x: to.x, y: to.y, s: to.s, duration, ease: "power2.inOut",
      onUpdate: () => { scene.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`; },
      onComplete: () => scene.classList.remove("instant"),
    });
  }

  /* ---------- la tele ---------- */
  function tvOn(variant) {
    variant === "secret" ? Sound.secret() : Sound.boot();
    body.classList.add("tv-on");
    startStatic();
    gsap.timeline().timeScale(ANIM_SPEED)
      .fromTo(".tv-flash", { opacity: 1 }, { opacity: 0, duration: .25, ease: "power1.out" }, 0)
      .fromTo(".tv-line", { opacity: 1, scaleX: 0, scaleY: 1 }, { scaleX: 1, duration: .1, ease: "power2.out" }, 0)
      .to(".tv-line", { scaleY: 70, opacity: 0, duration: .2, ease: "power2.in" }, .1)
      .fromTo(".tv-static", { opacity: 1 }, { opacity: 0, duration: .3, ease: "steps(5)" }, 0)
      .fromTo(".tv-boot", { opacity: 0 }, { opacity: 1, duration: .25 }, .3)
      .fromTo(".boot-cube", { rotation: -315, scale: 0 }, { rotation: 45, scale: 1, duration: .9, ease: "back.out(1.6)" }, .3);
    kidGlowOn();
  }
  function tvOff() {
    body.classList.remove("tv-on");
    gsap.timeline().timeScale(ANIM_SPEED)
      .fromTo(".tv-line", { opacity: 1, scaleX: 1, scaleY: 1 }, { scaleX: 0, duration: .25, ease: "power2.in" })
      .set(".tv-line", { opacity: 0 });
    kidGlowOff();
  }

  /* ---------- encender (click en la Play) ---------- */
  // devuelve una promesa que se cumple cuando aparece el contenido del tele
  function powerOn(view = "home", variant = "") {
    if (state !== "idle") return Promise.resolve();
    let done;
    const ready = new Promise(r => { done = r; });
    state = "booting";
    panX = 0;
    stopPage();
    Sound.unlock();
    body.classList.remove("idle");
    body.classList.toggle("boot-secret", variant === "secret");
    const tl = gsap.timeline().timeScale(ANIM_SPEED)
      .call(() => { Sound.click(); body.classList.add("ps-on"); }, null, 0) // sonido de la Play y lucecita
      .call(setKid, ["play_1"], .15)  // sorprendido
      .call(setKid, ["play_2"], .45)
      .call(setKid, ["play_3"], .62)
      .call(tvOn, [variant], .3);     // la tele se prende
    if (reducedMotion()) {
      tl.call(() => { showOS(view); done(); }, null, .9); // sin zoom: el tele aparece con un fundido
    } else {
      tl.call(() => playLoop(true), null, .62)  // jugando mientras dura el zoom
        .to(".room-vignette", { opacity: 0, duration: .6 }, .6)
        .add(tweenCamera(zoomTransform(), 1.6), .6)
        .call(() => { playLoop(false); showOS(view); done(); }, null, 2.2);
    }
    return ready;
  }

  function skipIntro(view = "home") {
    if (state !== "idle") return;
    state = "booting";
    stopPage();
    setKid("play_3");
    body.classList.remove("idle");
    body.classList.add("tv-on", "ps-on");
    gsap.set(".tv-boot", { opacity: 1 });
    kidGlowOn();
    scene.classList.add("instant");
    applyCamera();
    requestAnimationFrame(() => scene.classList.remove("instant"));
    showOS(view);
  }

  function showOS(view = "home") {
    state = "os";
    body.classList.remove("booting");
    body.classList.add("zoomed");
    os.hidden = false;
    os.classList.remove("closing");
    stopRain();
    Sound.rainLevel(.35); // dentro del tele la lluvia se escucha más lejos
    go(view, true);
  }

  /* ---------- apagar (salir del tele) ---------- */
  function powerOff() {
    if (state !== "os") return;
    state = "closing";
    Sound.off();
    closeModal(true);
    // la pantalla de arranque ("FM / nombre") no tiene que verse detrás del menú mientras se cierra
    gsap.set(".tv-boot", { opacity: 0 });
    os.classList.add("closing");
    const back = () => {
      state = "idle";
      gsap.set(".room-vignette", { clearProps: "opacity" });
      body.classList.add("idle");
      schedulePage();
      $("#ps-hit").focus({ preventScroll: true });
    };
    const tl = gsap.timeline().timeScale(ANIM_SPEED)
      .call(() => {
        os.hidden = true;
        body.classList.remove("zoomed", "dc-on", "boot-secret", "ps-on");
        history.replaceState(null, "", location.pathname + location.search);
        startRain();
        Sound.rainLevel(1);
        setKid("play_3");
        tvOff(); // la tele se apaga en una rayita
      }, null, .5);
    if (reducedMotion()) {
      tl.call(() => { state = "idle"; scene.classList.add("instant"); applyCamera(); }, null, .5)
        .call(setKid, ["play_1"], .8)
        .call(setKid, ["page_1"], 1.1)
        .call(back, null, 1.1);
    } else {
      tl.to(".room-vignette", { opacity: 1, duration: 1.2 }, .7)
        .add(tweenCamera(idleTransform(), 1.6), .7)   // el zoom vuelve
        .call(setKid, ["play_1"], 1.6)
        .call(setKid, ["page_1"], 2.1)
        .call(back, null, 2.3);
    }
  }

  // acercar la cámara a un objeto y volver
  async function focusOn(rect) {
    if (state !== "idle") return false;
    state = "focus";
    panX = 0;
    focusRect = { fill: .7, ...rect };
    Sound.rainLevel(.6);
    body.classList.remove("idle");
    body.classList.add("focused");
    scene.classList.add("focusing");
    applyCamera();
    await wait(950);
    return true;
  }
  async function unfocus() {
    if (state !== "focus") return;
    state = "idle";
    Sound.rainLevel(1);
    body.classList.remove("focused");
    applyCamera();
    await wait(950);
    scene.classList.remove("focusing");
    body.classList.add("idle");
  }

  $("#ps-hit").addEventListener("click", () => powerOn());
  let introEnter = null; // la define la pantalla PRESS START (más abajo)
  $("#skip-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    if (introEnter) introEnter(true);
    skipIntro();
  });

  /* ============================ MUTE ============================ */
  const muteBtn = $("#mute-btn");
  const paintMute = () => {
    muteBtn.textContent = Sound.muted ? "×" : "♪";
    muteBtn.setAttribute("aria-label", Sound.muted ? "Activar sonido" : "Silenciar sonido");
  };
  muteBtn.addEventListener("click", () => { Sound.toggle(); paintMute(); });
  paintMute();

  // la lluvia arranca con la primera interacción (los navegadores no dejan sonar nada antes)
  const startAudio = () => {
    Sound.unlock();
    Sound.ambience();
    removeEventListener("pointerdown", startAudio);
    removeEventListener("keydown", startAudio);
  };
  addEventListener("pointerdown", startAudio);
  addEventListener("keydown", startAudio);

  /* ============================ RELOJ ============================ */
  function tickClock() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    $("#clock").innerHTML = `${hh}<span class="colon">:</span>${mm}`;
    $("#os-time").textContent = `${hh}:${mm}`;
  }
  tickClock();
  setInterval(tickClock, 10000);

  /* ============================ LLUVIA Y AUTOS VOLADORES ============================ */
  const rain = $("#rain");
  const rc = rain.getContext("2d");
  const drops = Array.from({ length: 260 }, () => newDrop(true));
  const cars = Array.from({ length: 5 }, (_, i) => newCar(i * 140));
  let rainRAF = null;

  function newDrop(anyY) {
    return { x: Math.random() * 450 - 20, y: anyY ? Math.random() * 302 : -20, l: 10 + Math.random() * 14, v: 6 + Math.random() * 6, a: .35 + Math.random() * .45 };
  }
  function newCar(offset = 0) {
    const dir = Math.random() < .5 ? 1 : -1;
    return { x: dir > 0 ? -40 - offset : 450 + offset, y: 40 + Math.random() * 130, v: dir * (.5 + Math.random() * 1.1), c: Math.random() < .5 ? "255,80,190" : "80,230,255" };
  }
  function drawRain() {
    rc.clearRect(0, 0, 410, 302);
    rc.save();
    // recortar a los dos vidrios de la ventana
    rc.beginPath();
    rc.rect(0, 0, 260, 302);
    rc.rect(275, 0, 135, 302);
    rc.clip();
    for (const c of cars) {
      c.x += c.v;
      const g = rc.createLinearGradient(c.x - c.v * 30, 0, c.x, 0);
      g.addColorStop(0, `rgba(${c.c},0)`);
      g.addColorStop(1, `rgba(${c.c},.8)`);
      rc.fillStyle = g;
      rc.fillRect(Math.min(c.x, c.x - c.v * 30), c.y, Math.abs(c.v * 30), 2);
      rc.fillStyle = `rgba(${c.c},1)`;
      rc.fillRect(c.x - 1, c.y - .5, 3, 3);
      if (c.x < -80 || c.x > 490) Object.assign(c, newCar());
    }
    // lluvia / nieve según el clima real
    const n = Math.round(drops.length * weather.amount);
    const snow = weather.kind === "snow";
    const k = .55 + .45 * weather.amount; // llovizna: gotas más cortas y lentas
    rc.lineWidth = 1.3;
    for (let i = 0; i < n; i++) {
      const d = drops[i];
      if (snow) {
        d.y += d.v * .12; d.x += Math.sin(d.y / 18 + i) * .4;
        rc.fillStyle = `rgba(255,255,255,${d.a})`;
        rc.fillRect(d.x, d.y, 2, 2);
      } else {
        d.y += d.v * k; d.x += d.v * k * .15;
        rc.strokeStyle = isDay ? `rgba(225,235,255,${d.a})` : `rgba(180,205,255,${d.a})`;
        rc.beginPath();
        rc.moveTo(d.x, d.y);
        rc.lineTo(d.x + d.l * k * .15, d.y + d.l * k);
        rc.stroke();
      }
      if (d.y > 302) Object.assign(d, newDrop(false));
    }
    rc.restore();
    rainRAF = requestAnimationFrame(drawRain);
  }
  function startRain() { if (!rainRAF) rainRAF = requestAnimationFrame(drawRain); }
  function stopRain() { cancelAnimationFrame(rainRAF); rainRAF = null; }
  startRain();

  /* ============================ ESTÁTICA DEL TELE ============================ */
  const st = $(".tv-static");
  const sc = st.getContext("2d");
  function startStatic() {
    const img = sc.createImageData(100, 72);
    const t0 = performance.now();
    (function frame(t) {
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255;
        img.data[i] = v * .85; img.data[i + 1] = v * .85; img.data[i + 2] = v; img.data[i + 3] = 255;
      }
      sc.putImageData(img, 0, 0);
      if (t - t0 < 1300) requestAnimationFrame(frame);
    })(t0);
  }

  /* ============================ LUCES QUE PARPADEAN ============================ */
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // dark: tapa el cartel para que parezca que se apaga · glow: se prende un brillo
  const LIGHTS = [
    { type: "dark", x: 842, y: 70, w: 52, h: 56, r: 4, link: ".fx-neon" },  // letras LEVEL UP
    { type: "dark", x: 835, y: 59, w: 64, h: 78, r: 8, link: ".fx-neon" },  // cartel LEVEL UP entero
    { type: "dark", x: 1100, y: 32, w: 150, h: 58 },                        // STAR KNIGHTS
    { type: "dark", x: 95, y: 92, w: 27, h: 33, city: true },               // carteles de la ciudad
    { type: "dark", x: 180, y: 45, w: 10, h: 55, city: true },
    { type: "dark", x: 192, y: 152, w: 13, h: 20, city: true },
    { type: "dark", x: 367, y: 152, w: 30, h: 28, city: true },
    { type: "dark", x: 452, y: 130, w: 23, h: 75, city: true },
    { type: "dark", x: 452, y: 60, w: 30, h: 25, city: true },
  ];
  const BUTTONS = [ // botones del arcade
    [1090, 245, "#ff4040"], [1112, 272, "#ff3030"], [1126, 274, "#ff3030"], [1157, 267, "#ff3030"],
    [1172, 272, "#ffa030"], [1186, 272, "#40ff90"], [1160, 283, "#ff3030"], [1175, 284, "#ff8a30"],
  ];
  const blinkBox = $("#blinkers");
  const lightEls = LIGHTS.map(l => {
    const el = document.createElement("i");
    el.className = `blk ${l.type}`;
    Object.assign(el.style, { left: l.x + "px", top: l.y + "px", width: l.w + "px", height: l.h + "px" });
    if (l.r) el.style.borderRadius = l.r + "px";
    blinkBox.appendChild(el);
    return { el, link: l.link && $(l.link), city: !!l.city };
  });
  const buttonEls = BUTTONS.map(([x, y, c]) => {
    const el = document.createElement("i");
    el.className = "blk glow";
    Object.assign(el.style, { left: x - 10 + "px", top: y - 10 + "px", width: "20px", height: "20px" });
    el.style.setProperty("--c", c);
    blinkBox.appendChild(el);
    return el;
  });

  // parpadeo irregular tipo tubo de neón fallando
  async function flicker(el, link, times = Math.round(rand(2, 6))) {
    for (let i = 0; i < times * 2; i++) {
      el.classList.toggle("on");
      if (link) link.classList.toggle("off");
      await wait(rand(40, 170));
    }
    el.classList.remove("on");
    if (link) link.classList.remove("off");
    // a veces queda apagado un ratito y vuelve
    if (Math.random() < .2) {
      el.classList.add("on"); if (link) link.classList.add("off");
      await wait(rand(400, 1200));
      el.classList.remove("on"); if (link) link.classList.remove("off");
    }
  }
  (function lightLoop() {
    if (state === "idle") {
      const l = pick(lightEls.filter(l => !(isDay && l.city)));
      flicker(l.el, l.link);
    }
    setTimeout(lightLoop, rand(900, 2600));
  })();

  // lámpara de escritorio: de vez en cuando falla el foco
  const lampEls = [$("#desk-lamp"), $(".fx-lamp")];
  (function lampLoop() {
    setTimeout(async () => {
      if (state === "idle") {
        const n = Math.round(rand(2, 5));
        for (let i = 0; i < n; i++) {
          lampEls.forEach(e => e.classList.add("off"));
          Sound.buzz();
          await wait(rand(40, 140));
          lampEls.forEach(e => e.classList.remove("off"));
          await wait(rand(50, 220));
        }
      }
      lampLoop();
    }, rand(5000, 12000));
  })();

  /* ============================ MÁQUINA ARCADE (modo demo) ============================ */
  // el jueguito vive en js/arcade.js; acá solo las luces de los botones y el récord en pantalla
  let chase = 0;
  setInterval(() => {
    if (state !== "idle" || body.classList.contains("arcade-playing")) return;
    buttonEls.forEach((b, i) => b.classList.toggle("on", i === chase % buttonEls.length || Math.random() < .08));
    chase++;
  }, 240);
  const replay = (el, cls = "go") => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  /* ============================ CARTELITOS AL PASAR EL MOUSE ============================ */
  // cada zona clickeable con data-label="id" muestra ese cartelito al pasar el mouse
  $$("#hotspots [data-label]").forEach(hit => {
    const label = $("#" + hit.dataset.label);
    const on = () => label.classList.add("show");
    const off = () => label.classList.remove("show");
    hit.addEventListener("pointerenter", on);
    hit.addEventListener("pointerleave", off);
    hit.addEventListener("focus", on);
    hit.addEventListener("blur", off);
  });
  // Enter / espacio sobre una zona = click
  $$("#hotspots [role=button]").forEach(hit => hit.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); hit.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  }));

  /* ============================ DÍA Y NOCHE EN LA VENTANA ============================ */
  // ?hora=14 en la URL para probar otra hora
  function updateSky() {
    const forced = new URLSearchParams(location.search).get("hora");
    const h = forced !== null ? +forced : new Date().getHours();
    const phase = (h >= 8 && h < 18) ? "day" : (h >= 6 && h < 8) || (h >= 18 && h < 20) ? "dusk" : "night";
    body.classList.remove("day", "dusk", "night");
    body.classList.add(phase);
    isDay = phase === "day";
  }
  updateSky();
  setInterval(updateSky, 60000);

  /* ============================ CLIMA REAL EN LA VENTANA ============================ */
  // Usa el clima actual de la ciudad de data.js (Open-Meteo, gratis y sin clave).
  // ?clima=lluvia | tormenta | llovizna | nublado | niebla | nieve | despejado para probar.
  const WEATHER_NAMES = { clear: "DESPEJADO", cloudy: "NUBLADO", fog: "NIEBLA", drizzle: "LLOVIZNA", rain: "LLUVIA", storm: "TORMENTA", snow: "NIEVE" };
  const FORCED = { despejado: ["clear", 0], nublado: ["cloudy", 0], niebla: ["fog", 0], llovizna: ["drizzle", .35], lluvia: ["rain", .75], tormenta: ["storm", 1], nieve: ["snow", .6] };

  function fromCode(code, mm) {
    if ([95, 96, 99].includes(code)) return ["storm", 1];
    if ([71, 73, 75, 77, 85, 86].includes(code)) return ["snow", code === 75 || code === 86 ? .9 : .6];
    if ([82, 65].includes(code)) return ["rain", .95];
    if ([63, 81, 66, 67].includes(code)) return ["rain", .75];
    if ([61, 80].includes(code)) return ["rain", .55];
    if ([51, 53, 55, 56, 57].includes(code)) return ["drizzle", .35];
    if (mm > 0) return ["drizzle", .35];
    if ([45, 48].includes(code)) return ["fog", 0];
    if (code === 3) return ["cloudy", 0];
    return ["clear", 0];
  }

  function applyWeather(kind, amount, temp) {
    weather = { kind, amount };
    body.classList.remove("w-clear", "w-cloudy", "w-fog", "w-drizzle", "w-rain", "w-storm", "w-snow");
    body.classList.add(`w-${kind}`);
    if (kind === "drizzle" || kind === "storm") body.classList.add("w-rain");
    Sound.rainAmount(kind === "snow" ? 0 : amount);
    const c = D.clima;
    $("#os-weather").textContent = c ? `${c.ciudad.toUpperCase()}${temp != null ? ` ${Math.round(temp)}°` : ""} ${WEATHER_NAMES[kind]}` : "";
  }

  async function updateWeather() {
    const forced = (new URLSearchParams(location.search).get("clima") || "").toLowerCase();
    if (FORCED[forced]) return applyWeather(...FORCED[forced], null);
    const c = D.clima;
    if (!c) return applyWeather("clear", 0, null);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&current=temperature_2m,precipitation,weather_code&timezone=auto`;
      const j = await (await fetch(url)).json();
      const cur = j.current;
      applyWeather(...fromCode(cur.weather_code, cur.precipitation), cur.temperature_2m);
    } catch (e) {
      applyWeather("clear", 0, null); // sin conexión: ventana despejada y sin sonido de lluvia
    }
  }
  updateWeather();
  setInterval(updateWeather, 15 * 60 * 1000);

  // relámpagos cuando hay tormenta
  (function lightningLoop() {
    setTimeout(() => {
      if (weather.kind === "storm" && state !== "os") {
        replay($("#lightning"), "flash");
        replay($("#room-flash"), "flash");
        const far = Math.random();
        setTimeout(() => Sound.thunder(state === "idle" ? 1 - far * .5 : .4), 300 + far * 1500);
      }
      lightningLoop();
    }, rand(6000, 16000));
  })();

  /* ============================ CÓDIGO SECRETO ============================ */
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let konami = 0;
  let secretUnlocked = false;
  try { secretUnlocked = localStorage.getItem("secreto") === "1"; } catch (e) {}

  addEventListener("keydown", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    konami = (k === KONAMI[konami]) ? konami + 1 : (k === KONAMI[0] ? 1 : 0);
    if (konami === KONAMI.length) { konami = 0; unlockSecret(); }
  }, true);

  // en celular: tocar 5 veces seguidas la consola gris del piso
  let taps = [];
  $("#dc-hit").addEventListener("click", () => {
    const now = Date.now();
    taps = taps.filter(t => now - t < 2500).concat(now);
    Sound.unlock();
    Sound.move();
    $("#dc-led").classList.add("blinkonce");
    setTimeout(() => $("#dc-led").classList.remove("blinkonce"), 150);
    if (taps.length >= 5) { taps = []; unlockSecret(); }
  });

  async function unlockSecret() {
    if (!D.secretos || !D.secretos.length) return;
    secretUnlocked = true;
    try { localStorage.setItem("secreto", "1"); } catch (e) {}
    $(".menu-secret").hidden = false;
    Sound.unlock();
    Sound.secret();
    toast("★ CÓDIGO SECRETO DESBLOQUEADO ★", body);
    if (state === "os") { closeModal(true); go("secreto", true); return; }
    if (state !== "idle") return;
    body.classList.add("dc-on");
    await wait(1400);
    powerOn("secreto", "secret");
  }

  /* ============================ CONTENIDO DEL TELE ============================ */
  const COLORS = [["#ff3fb4", "#8b5cff"], ["#3ff3ff", "#2b54ff"], ["#ffd23f", "#ff6b3f"], ["#5dff8f", "#1d8f8f"], ["#ff6b3f", "#8b1d5e"], ["#8b5cff", "#3ff3ff"]];
  const art = (p, i) => {
    // imagen entera sobre fondo oscuro (sirve tanto para capturas horizontales como de celular)
    if (p.imagen) return `background:#0b0618 url('${esc(p.imagen)}') center / contain no-repeat`;
    const [a, b] = COLORS[i % COLORS.length];
    return `background-image:
      repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 4px, transparent 4px 8px),
      repeating-linear-gradient(90deg, rgba(0,0,0,.12) 0 4px, transparent 4px 8px),
      linear-gradient(135deg, ${a}, ${b})`;
  };
  const stage = (i) => `STAGE ${Math.floor(i / 4) + 1}-${(i % 4) + 1}`;
  // fotos de un proyecto: imagenes: [...] o imagen: "..."
  const shots = (p) => (p.imagenes && p.imagenes.length ? p.imagenes : p.imagen ? [p.imagen] : []);
  const getProject = (id) => {
    const secret = String(id).startsWith("s");
    const i = secret ? +String(id).slice(1) : +id;
    const p = secret ? { resumen: "", tech: [], ...(D.secretos || [])[i] } : D.proyectos[i];
    return { p, i, secret, label: secret ? `BONUS ${i + 1}` : stage(i), color: secret ? i + 2 : i };
  };
  // tarjeta que se da vuelta: frente siempre igual (portada STAGE con color), dorso con las fotos (o la descripción si no hay fotos)
  function cardHTML(id) {
    const { p, label, color } = getProject(id);
    const imgs = shots(p);
    return `
        <div class="cart flip" tabindex="0" role="button" aria-pressed="false" data-flip="${id}" aria-label="${esc(p.titulo)}: dar vuelta la tarjeta">
          <div class="cart-inner">
            <div class="cart-face cart-front">
              <div class="cart-art" style="${art({}, color)}">${esc(label)}</div>
              <div class="cart-body">
                <span class="cart-stage">${esc(label)}${p.anio ? ` · ${esc(p.anio)}` : ""}</span>
                <span class="cart-title">${esc(p.titulo)}</span>
                <span class="cart-sum">${esc(p.resumen || p.descripcion || "")}</span>
                <span class="tags">${(p.tech || []).map(t => `<span class="tag">${esc(t)}</span>`).join("")}</span>
                <span class="flip-hint">↻ ${imgs.length ? `VER FOTOS${imgs.length > 1 ? ` (${imgs.length})` : ""}` : "VER MÁS"}</span>
              </div>
            </div>
            <div class="cart-face cart-back">
              ${imgs.length ? `
              <div class="shots" data-i="0">
                ${imgs.map((src, k) => `<img data-src="${esc(src)}" alt="${esc(p.titulo)}: foto ${k + 1}" class="${k === 0 ? "on" : ""}" data-zoom="${id}" draggable="false">`).join("")}
                ${imgs.length > 1 ? `
                <button class="shot-btn prev" data-shot="-1" aria-label="Foto anterior">◄</button>
                <button class="shot-btn next" data-shot="1" aria-label="Foto siguiente">►</button>
                <span class="shot-count">1/${imgs.length}</span>` : ""}
                <span class="shot-zoom" aria-hidden="true">⤢</span>
              </div>` : `<p class="back-desc">${esc(p.descripcion || p.resumen || "")}</p>`}
              <div class="back-actions">
                <button class="btn" data-project="${id}">+ INFO</button>
                ${p.demo ? `<a class="btn primary" href="${esc(p.demo)}" target="_blank" rel="noopener">► DEMO</a>` : ""}
                ${p.codigo ? `<a class="btn" href="${esc(p.codigo)}" target="_blank" rel="noopener">&lt;/&gt; CÓDIGO</a>` : ""}
              </div>
            </div>
          </div>
        </div>`;
  }
  const backBtn = `<button class="back" data-go="home">◄ VOLVER</button>`;
  // la letra pixel no tiene mayúsculas con tilde: se dibuja la vocal sin tilde y la tilde con CSS (.acc);
  // los lectores de pantalla leen el texto original
  const pixelText = (t) => /[ÁÉÍÓÚ]/.test(t)
    ? `<span class="sr-only">${esc(t)}</span><span aria-hidden="true">${esc(t).replace(/[ÁÉÍÓÚ]/g, c => `<span class="acc">${"AEIOU"["ÁÉÍÓÚ".indexOf(c)]}</span>`)}</span>`
    : esc(t);
  // convierte "fiverr.com/usuario" o "https://..." (ya escapado) en links
  const linkify = (text) => text.replace(/\b((?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+\/[^\s<]*[^\s<.,;:!?)])/gi,
    (m) => `<a href="${/^https?:/i.test(m) ? m : "https://" + m}" target="_blank" rel="noopener">${m}</a>`);

  function render() {
    // el título de la pestaña queda el del <head> (lo usan Google y las vistas previas)
    $(".boot-initials").textContent = D.iniciales;
    $(".boot-name").textContent = D.nombre.toUpperCase();
    $("#os-player").textContent = D.nombre.toUpperCase();
    $("#os-status").textContent = D.disponible ? "DISPONIBLE PARA PROYECTOS" : "EN UNA PARTIDA";
    if (!D.disponible) $("#os-status").style.color = "var(--yellow)";
    $("#home-name").textContent = D.nombre.toUpperCase();
    $("#home-role").textContent = D.rol;

    // PERFIL
    $("#view-perfil").innerHTML = `
      <div class="sec-head">${backBtn}<h2 class="sec-title">PERFIL</h2><span class="sec-sub">PLAYER SELECT</span></div>
      <div class="perfil">
        <div class="panel card-char">
          <div class="avatar">${D.avatar ? `<img src="${esc(D.avatar)}" alt="${esc(D.nombre)}">` : esc(D.iniciales)}</div>
          <div>
            <p class="char-name">${esc(D.nombre.toUpperCase())}</p>
            <div class="char-meta">CLASE: ${esc(D.rol)}<br>BASE: ${esc(D.ubicacion)}</div>
            <div class="hearts" aria-hidden="true">♥♥♥♥♥</div>
          </div>
        </div>
        <div style="display:grid;gap:18px">
          <div class="panel bio"><h3>&gt; HISTORIA</h3>${D.bio.map(p => `<p>${esc(p)}</p>`).join("")}</div>
          <div class="panel"><h3>&gt; QUEST LOG</h3>
            <ul class="quest">${D.experiencia.map(x => `
              <li><b>${esc(x.puesto)}</b><span class="q-meta">${esc(x.lugar)} · ${esc(x.periodo)}</span><span class="q-det">${esc(x.detalle)}</span></li>`).join("")}
            </ul>
          </div>
        </div>
      </div>`;

    // PROYECTOS
    $("#view-proyectos").innerHTML = `
      <div class="sec-head">${backBtn}<h2 class="sec-title">PROYECTOS</h2><span class="sec-sub">SELECT STAGE · ${D.proyectos.length} NIVELES</span></div>
      <div class="stages">${D.proyectos.map((p, i) => cardHTML(String(i))).join("")}</div>
      <p class="flip-help">Tocá una tarjeta para darla vuelta · ← → cambian de foto · ESC la vuelve al frente</p>`;

    // HABILIDADES
    $("#view-habilidades").innerHTML = `
      <div class="sec-head">${backBtn}<h2 class="sec-title">HABILIDADES</h2><span class="sec-sub">STATS DEL PERSONAJE</span></div>
      <div class="skills">${D.habilidades.map(g => `
        <div class="panel"><h3>&gt; ${pixelText(g.grupo)}</h3>
          ${g.items.map(s => {
            const n = Math.round(clamp(s.nivel, 0, 100) / 10);
            return `<div class="skill"><span class="skill-name">${esc(s.nombre)}</span><span class="skill-lv">LV ${String(n).padStart(2, "0")}</span>
              <div class="bar" role="img" aria-label="${esc(s.nombre)}: nivel ${n} de 10">${Array.from({ length: 10 }, (_, k) => `<i class="${k < n ? "on" : ""}" style="animation-delay:${k * 40}ms"></i>`).join("")}</div></div>`;
          }).join("")}
        </div>`).join("")}
      </div>`;

    // CONTACTO
    const c = D.contacto;
    const row = (ico, label, href, ext = true) => href ? `
      <a class="link" href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ""}><span class="ico">${ico}</span>${esc(label)}<span class="go">►</span></a>` : "";
    $("#view-contacto").innerHTML = `
      <div class="sec-head">${backBtn}<h2 class="sec-title">CONTACTO</h2><span class="sec-sub">PLAYER 2 ¿TE SUMÁS?</span></div>
      <div class="contact">
        ${D.pizza ? `<div class="pizza-box" id="pizza-box"><span class="pizza-ico" aria-hidden="true">🍕</span><div><b>${esc(D.pizza.titulo)}</b><p>${linkify(esc(D.pizza.texto))}</p></div></div>` : ""}
        <p class="contact-pre">CONTINUE? <span class="blink">9</span></p>
        <p class="contact-msg">¿Tenés un proyecto, una propuesta o solo querés decir hola? Escribime.</p>
        <div class="links">
          ${row("EMAIL", c.email, c.email && `mailto:${c.email}`, false)}
          <button class="link" data-contact><span class="ico">MENSAJE</span>Escribime por el formulario<span class="go">►</span></button>
          ${row("GITHUB", c.github.replace(/^https?:\/\/(www\.)?/, ""), c.github)}
          ${row("LINKEDIN", c.linkedin.replace(/^https?:\/\/(www\.)?/, ""), c.linkedin)}
          ${row("CV", "Descargar CV", c.cv)}
        </div>
        ${c.email ? `<div class="btns" style="justify-content:center"><button class="btn" id="copy-email">COPIAR EMAIL</button></div>` : ""}
      </div>`;

    // SECRETO (código Konami)
    const sec = D.secretos || [];
    $("#view-secreto").innerHTML = `
      <div class="sec-head">${backBtn}<h2 class="sec-title secret-title">★ SECRETO ★</h2><span class="sec-sub">NIVEL OCULTO · PROYECTOS RETRO</span></div>
      <p class="secret-intro">Encontraste el cuarto escondido. Acá van los proyectos con soldador, polvo y cartuchos.</p>
      <div class="stages secret-stages">${sec.map((p, i) => cardHTML(`s${i}`)).join("")}</div>`;
    $(".menu-secret").hidden = !secretUnlocked;
  }

  /* ============================ NAVEGACIÓN ============================ */
  const VIEWS = ["home", "perfil", "proyectos", "habilidades", "contacto", "secreto"];
  let current = "home";

  function go(view, silent = false) {
    if (!VIEWS.includes(view) || (view === "secreto" && !secretUnlocked)) view = "home";
    if (!silent) (view === "home" ? Sound.back : Sound.select)();
    current = view;
    $$(".view", os).forEach(v => { v.hidden = v.dataset.view !== view; });
    const v = $(`#view-${view}`);
    v.scrollTop = 0;
    // re-dispara las animaciones de la vista
    v.style.animation = "none"; v.offsetHeight; v.style.animation = "";
    history.replaceState(null, "", view === "home" ? location.pathname + location.search : `#${view}`);
    const first = view === "home" ? $(".menu-item", v) : ($(".cart, .link", v) || $(".back", v));
    (first || v).focus({ preventScroll: true });
  }

  function openProject(id) {
    const { p, label, color } = getProject(id);
    if (!p) return;
    const first = shots(p)[0];
    Sound.select();
    $(".modal-box", modal).innerHTML = `
      <div class="cart-art${first ? " has-img" : ""}" style="${art(first ? { imagen: first } : {}, color)}">${first ? "" : esc(label)}</div>
      <div class="modal-body">
        <span class="cart-stage">${esc(label)}${p.anio ? ` · ${esc(p.anio)}` : ""}</span>
        <h2 id="modal-title">${esc(p.titulo)}</h2>
        <p>${esc(p.descripcion || p.resumen)}</p>
        <div class="tags">${(p.tech || []).map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <div class="btns">
          ${p.demo ? `<a class="btn primary" href="${esc(p.demo)}" target="_blank" rel="noopener">► JUGAR (DEMO)</a>` : ""}
          ${p.codigo ? `<a class="btn" href="${esc(p.codigo)}" target="_blank" rel="noopener">&lt;/&gt; CÓDIGO</a>` : ""}
          <button class="btn" data-close>✕ CERRAR</button>
        </div>
      </div>`;
    modal.hidden = false;
    modal.dataset.from = id;
    ($(".btn", modal)).focus({ preventScroll: true });
  }
  function closeModal(silent = false) {
    if (modal.hidden) return;
    modal.hidden = true;
    if (!silent) Sound.back();
    const from = $(`.cart[data-flip="${modal.dataset.from}"]`);
    if (from) from.focus({ preventScroll: true });
  }

  /* ---------- tarjetas que se dan vuelta ---------- */
  function loadShots(card) {
    $$(".shots img[data-src]", card).forEach(img => { img.src = img.dataset.src; img.removeAttribute("data-src"); });
  }
  function flipCard(card, on = !card.classList.contains("flipped")) {
    if (on) $$(".cart.flipped", os).forEach(c => c !== card && flipCard(c, false)); // una a la vez
    if (on) loadShots(card);
    card.classList.toggle("flipped", on);
    card.setAttribute("aria-pressed", on);
    Sound.whoosh();
  }
  function showShot(card, dir) {
    const box = $(".shots", card);
    const imgs = box ? $$("img", box) : [];
    if (imgs.length < 2) return false;
    const i = (+box.dataset.i + dir + imgs.length) % imgs.length;
    box.dataset.i = i;
    imgs.forEach((img, k) => img.classList.toggle("on", k === i));
    $(".shot-count", box).textContent = `${i + 1}/${imgs.length}`;
    Sound.move();
    return true;
  }

  /* ---------- foto ampliada ---------- */
  let zoom = null;
  function openZoom(id, start = 0) {
    const { p } = getProject(id);
    const imgs = shots(p);
    if (!imgs.length) return;
    const el = document.createElement("div");
    el.className = "zoom";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", `Fotos de ${p.titulo}`);
    el.innerHTML = `
      <img alt="">
      ${imgs.length > 1 ? `<button class="shot-btn prev" data-zshot="-1" aria-label="Foto anterior">◄</button><button class="shot-btn next" data-zshot="1" aria-label="Foto siguiente">►</button>` : ""}
      <span class="zoom-cap"></span>
      <button class="btn zoom-close" data-zclose>✕ CERRAR</button>`;
    os.appendChild(el);
    zoom = { el, imgs, i: start, title: p.titulo };
    paintZoom();
    Sound.select();
    $(".zoom-close", el).focus({ preventScroll: true });
  }
  function paintZoom(dir = 0) {
    zoom.i = (zoom.i + dir + zoom.imgs.length) % zoom.imgs.length;
    const img = $("img", zoom.el);
    img.src = zoom.imgs[zoom.i];
    img.alt = `${zoom.title}: foto ${zoom.i + 1}`;
    $(".zoom-cap", zoom.el).textContent = `${zoom.title.toUpperCase()} · ${zoom.i + 1}/${zoom.imgs.length}`;
    if (dir) Sound.move();
  }
  function closeZoom() {
    if (!zoom) return;
    zoom.el.remove();
    zoom = null;
    Sound.back();
  }

  // deslizar el dedo sobre las fotos cambia de foto
  let swipe = null, swiped = false;
  os.addEventListener("pointerdown", (e) => {
    const box = e.target.closest(".shots");
    swipe = box ? { x: e.clientX, card: box.closest(".cart") } : null;
    swiped = false;
  });
  os.addEventListener("pointerup", (e) => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x;
    if (Math.abs(dx) > 40) { swiped = showShot(swipe.card, dx < 0 ? 1 : -1); }
    swipe = null;
  });

  os.addEventListener("click", (e) => {
    if (swiped) { swiped = false; return; }
    if (e.target === modal) return closeModal();
    if (zoom && e.target === zoom.el) return closeZoom();
    const t = e.target.closest("[data-go],[data-action],[data-project],[data-close],#copy-email,[data-shot],[data-zshot],[data-zclose],[data-zoom],a[href],[data-flip]");
    if (!t) return;
    if (t.dataset.go) go(t.dataset.go);
    else if (t.dataset.action === "off") powerOff();
    else if (t.dataset.project) openProject(t.dataset.project);
    else if ("close" in t.dataset) closeModal();
    else if (t.id === "copy-email") copyEmail();
    else if (t.dataset.shot) showShot(t.closest(".cart"), +t.dataset.shot);
    else if (t.dataset.zshot) paintZoom(+t.dataset.zshot);
    else if ("zclose" in t.dataset) closeZoom();
    else if (t.dataset.zoom) openZoom(t.dataset.zoom, +t.closest(".shots").dataset.i);
    else if (t.dataset.flip) flipCard(t);
    // los links (demo / código) siguen su camino sin dar vuelta la tarjeta
  });

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(D.contacto.email);
      toast("EMAIL COPIADO ✓");
      Sound.select();
    } catch (e) {
      location.href = `mailto:${D.contacto.email}`;
    }
  }
  function toast(msg, parent = os) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    parent.appendChild(el);
    setTimeout(() => el.remove(), 1600);
  }

  // sonido al mover el foco con el mouse
  os.addEventListener("pointerover", (e) => {
    const t = e.target.closest("button, a");
    if (t && t !== os._lastHover) { os._lastHover = t; Sound.move(); }
  });

  // flechas / enter / escape
  addEventListener("keydown", (e) => {
    if (state === "idle") {
      if ((e.key === "Enter" || e.key === " ") && document.activeElement === body) { e.preventDefault(); powerOn(); }
      return;
    }
    if (state !== "os") return;

    const active = document.activeElement;
    const card = active && active.closest && active.closest(".cart.flip");

    if (e.key === "Escape") {
      e.preventDefault();
      if (zoom) closeZoom();
      else if (!modal.hidden) closeModal();
      else if (card && card.classList.contains("flipped")) { flipCard(card, false); card.focus({ preventScroll: true }); }
      else if (current !== "home") go("home");
      else powerOff(); // en el menú principal, ESC vuelve al cuarto como APAGAR
      return;
    }
    // foto ampliada: ← → cambian de foto
    if (zoom) {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); paintZoom(e.key === "ArrowLeft" ? -1 : 1); }
      return;
    }
    // Enter / espacio sobre una tarjeta: darla vuelta
    if (active && active.classList.contains("flip") && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      flipCard(active);
      return;
    }
    // tarjeta dada vuelta con varias fotos: ← → cambian de foto
    if (card && card.classList.contains("flipped") && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      if (showShot(card, e.key === "ArrowLeft" ? -1 : 1)) { e.preventDefault(); return; }
    }
    const arrows = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
    if (!arrows.includes(e.key)) return;

    const scope = modal.hidden ? $(`#view-${current}`) : modal;
    const visible = (el) => el.offsetParent !== null && getComputedStyle(el).visibility !== "hidden";
    const items = $$("button, a[href], .cart.flip", scope).filter(visible);
    if (!items.length) return;
    e.preventDefault();
    let i = items.indexOf(document.activeElement);
    let step = (e.key === "ArrowUp" || e.key === "ArrowLeft") ? -1 : 1;

    // en la grilla de proyectos, arriba/abajo saltan una fila
    if (active && active.classList.contains("cart") && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      const cols = getComputedStyle(active.parentElement).gridTemplateColumns.split(" ").length;
      const carts = $$(".cart", scope);
      const ci = carts.indexOf(active) + step * cols;
      if (ci >= 0 && ci < carts.length) { carts[ci].focus(); Sound.move(); return; }
      if (ci < 0) { $(".back", scope).focus(); Sound.move(); return; }
      return;
    }
    i = i < 0 ? 0 : (i + step + items.length) % items.length;
    items[i].focus();
    items[i].scrollIntoView({ block: "nearest" });
    Sound.move();
  });

  /* ============================ API PARA LOS OTROS ARCHIVOS ============================ */
  window.Room = {
    D, Sound, wait, rand, pick, esc, replay, toast,
    get state() { return state; },
    get isDay() { return isDay; },
    focusOn, unfocus, powerOn,
    buttons: buttonEls,
  };

  /* ============================ INICIO ============================ */
  render();
  body.classList.add("idle");
  scene.classList.add("instant");
  applyCamera();
  requestAnimationFrame(() => requestAnimationFrame(() => scene.classList.remove("instant")));

  const deep = location.hash.slice(1);
  if (VIEWS.includes(deep)) skipIntro(deep);

  /* ============================ PANTALLA "PRESS START" ============================ */
  // Los navegadores no dejan sonar nada hasta el primer click o tecla:
  // esta pantalla pide ese primer toque, así el cuarto aparece ya con sonido.
  // Se desactiva con pantallaInicio: false en data.js.
  const intro = $("#intro");
  if (D.pantallaInicio === false || VIEWS.includes(deep)) {
    intro.remove();
  } else {
    $(".intro-name", intro).textContent = D.nombre.toUpperCase();
    $(".intro-role", intro).textContent = D.rol;
    body.classList.add("intro-on");
    const enter = introEnter = (withSound) => {
      introEnter = null;
      removeEventListener("keydown", onKey, true);
      if (!withSound && !Sound.muted) { Sound.toggle(); paintMute(); }
      Sound.unlock();
      Sound.ambience();
      Sound.coin();
      intro.classList.add("leaving");
      body.classList.remove("intro-on");
      setTimeout(() => intro.remove(), 900);
    };
    const onKey = (e) => {
      if (e.key === "Tab") return; // dejar navegar con el teclado hasta "sin sonido"
      // las teclas en servicios, WhatsApp/mail o "saltar intro" van a esos botones, no a la intro
      if (!$("#servicios").hidden || !$("#contacto-form").hidden || (e.target.closest && e.target.closest("#fab, #hud"))) return;
      e.preventDefault();
      e.stopPropagation();
      enter(!(e.target && e.target.classList && e.target.classList.contains("intro-mute")));
    };
    addEventListener("keydown", onKey, true);
    intro.addEventListener("click", (e) => {
      e.stopPropagation();
      enter(!e.target.closest(".intro-mute"));
    });
    $(".intro-start", intro).focus({ preventScroll: true });
  }

  /* ============================ SERVICIOS (acceso rápido) ============================ */
  // Para el que no quiere jugar: servicios, casos y WhatsApp en una página simple.
  // Se abre con "VER SERVICIOS" (arriba, en la intro y en el cuarto) o con el link /#servicios.
  const svc = $("#servicios");
  let svcFrom = null;
  function openServices() {
    if (!svc.hidden) return;
    svcFrom = document.activeElement;
    svc.hidden = false;
    svc.scrollTop = 0;
    history.replaceState(null, "", "#servicios");
    Sound.select();
    $(".svc-close", svc).focus({ preventScroll: true });
  }
  function closeServices() {
    if (svc.hidden) return;
    svc.hidden = true;
    history.replaceState(null, "", location.pathname + location.search);
    Sound.back();
    if (svcFrom && svcFrom.focus) svcFrom.focus({ preventScroll: true });
  }
  $("#svc-link").addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); openServices(); });
  svc.addEventListener("click", (e) => { if (e.target.closest("[data-svc-close]")) closeServices(); });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !svc.hidden) { e.preventDefault(); closeServices(); }
  });
  if (deep === "servicios") openServices();

  /* ============================ FORMULARIO DE CONTACTO ============================ */
  // Lo abren el botón fijo de abajo y "Hablemos". Se envía a Netlify Forms, que manda el mensaje a tu mail.
  const cf = $("#contacto-form");
  const cfForm = $("form", cf);
  const cfStatus = $(".cf-status", cf);
  let cfFrom = null;
  function openContact() {
    if (!cf.hidden) return;
    cfFrom = document.activeElement;
    cf.hidden = false;
    body.classList.add("cf-on");
    Sound.select();
    $("#cf-nombre").focus({ preventScroll: true });
  }
  function closeContact() {
    if (cf.hidden) return;
    cf.hidden = true;
    body.classList.remove("cf-on");
    Sound.back();
    if (cfFrom && cfFrom.focus) cfFrom.focus({ preventScroll: true });
  }
  $$("[data-contact]").forEach(b => b.addEventListener("click", (e) => { e.stopPropagation(); openContact(); }));
  cf.addEventListener("click", (e) => { if (e.target === cf || e.target.closest("[data-cf-close]")) closeContact(); });
  // lo que se escribe acá no tiene que mover el cuarto, el tele ni los jueguitos
  cf.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Escape") { e.preventDefault(); closeContact(); }
  });
  cfForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const send = $(".cf-send", cf);
    send.disabled = true;
    cfStatus.className = "cf-status";
    cfStatus.textContent = "ENVIANDO…";
    try {
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(cfForm)).toString(),
      });
      if (!res.ok) throw new Error(res.status);
      cfForm.reset();
      cfStatus.className = "cf-status ok";
      cfStatus.textContent = "¡Mensaje enviado! Te respondo pronto.";
      Sound.coin();
    } catch (err) {
      cfStatus.className = "cf-status err";
      cfStatus.textContent = "No se pudo enviar. Probá de nuevo en un rato.";
      Sound.back();
    } finally {
      send.disabled = false;
    }
  });
})();
