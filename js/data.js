/* =========================================================
   DATOS DE FELIX — editá solo este archivo.
   Todo lo que muestra la terminal (y lo que sabe Monstruito) sale de acá.
   ========================================================= */
window.PORTFOLIO = {
  nombre: "Felix Masera",
  iniciales: "FM",
  rol: "Automatización e IA",
  ubicacion: "Mendoza, AR",
  disponible: true, // muestra "disponible para proyectos"
  disponibilidad: "4 h por día, lunes a viernes · Mendoza (UTC-3)",
  // se destaca en neofetch
  destacado: {
    texto: "Template aprobado en la galería oficial de n8n: extracción de transacciones de PDFs bancarios a Google Sheets con Gemini",
    url: "https://n8n.io/workflows/21114",
    perfil: "https://n8n.io/creators/agentediario",
  },
  pantallaInicio: true, // pantalla "PRESS START" al entrar (activa el sonido). false = entrar directo al cuarto
  nene: false, // true = el nene leyendo en el puf (y jugando al prender la consola). false = cuarto vacío

  // Ruta a una foto/avatar (ej: "assets/avatar.png"). Si queda vacío se usan las iniciales.
  avatar: "",

  bio: [
    "Hola, soy Felix. Automatizo procesos de back office en una empresa real (extracción de datos de PDFs, reportes, alertas) y, desde 2025, hago automatizaciones freelance: bots de Telegram y WhatsApp, flujos con n8n y Apps Script, y herramientas en Python.",
    "Construyo con ayuda de IA (Claude): yo diseño la solución, la armo, la pruebo y la pongo en marcha. Nada se presenta ni se paga sin validación humana, todo se prueba sobre copias y los datos se anonimizan antes de pasar por IA.",
    "Fuera de la compu soy retro: reparo PlayStation 1 y le instalé un GDEMU a mi Dreamcast.",
  ],

  // Se muestra en PERFIL como "QUEST LOG"
  experiencia: [
    { puesto: "Automatización de back office", lugar: "Empresa real", periodo: "Hoy", detalle: "Extracción de datos de PDFs, reportes y alertas automáticas, y el motor de extracción bancaria en producción." },
    { puesto: "Automatización freelance", lugar: "Fiverr · Workana · Upwork", periodo: "2025 — hoy", detalle: "Bots de Telegram y WhatsApp y flujos en n8n y Apps Script a medida. Ej.: bot de vinos (ventas, gastos y stock en Sheets) y demo de alertas automáticas de vencimientos y recordatorios (Sheet + Gmail + log)." },
    { puesto: "AI Automation", lugar: "Soy Henry", periodo: "En curso", detalle: "Formación en automatización con inteligencia artificial." },
    { puesto: "Python", lugar: "Coderhouse", periodo: "2023", detalle: "Curso de 52 horas (13 semanas). Top 10 del curso." },
    { puesto: "Ciberseguridad", lugar: "Coderhouse", periodo: "2022", detalle: "Curso de 30 horas (8 semanas), certificado por Delta Protect." },
  ],

  proyectos: [
    {
      titulo: "Motor de extracción bancaria",
      anio: "2025",
      resumen: "En producción: convierte extractos bancarios en PDF de distintos bancos en asientos clasificados.",
      descripcion: "OCR y un parser por banco. Cada movimiento se clasifica con un diccionario concepto→cuenta que aprende de las correcciones (fuzzy matching). Lo que queda debajo de 0,85 de confianza va a una hoja de revisión humana. Los datos se anonimizan antes de cualquier uso de IA y se controla que cierren los saldos. La v3, todavía en pruebas, suma un resumen de gastos bancarios por categoría (imp. a los débitos y créditos, comisiones, IVA, percepciones, IIBB, SIRCREB), una propuesta de asiento balanceado y la conciliación contra el mayor con cheques pendientes. Está en producción en un back office real y procesa los extractos de unas 25 de ~100 empresas; probado con extractos de 2025 y 2026. 26 tests automatizados. El motor es privado; una versión con n8n y Gemini está aprobada como template en la galería oficial de n8n.",
      tech: ["Python", "OCR", "rapidfuzz", "Excel", "pytest"],
      demo: "",
      codigo: "https://n8n.io/workflows/21114",
      imagen: "",
    },
    {
      titulo: "Agente revisor de comprobantes",
      anio: "",
      resumen: "Revisa comprobantes de pago contra los pagos esperados y pide aprobación por Telegram.",
      descripcion: "Un flujo de n8n con Claude lee cada comprobante y lo cruza con los pagos esperados en Google Sheets. Después pide aprobación por Telegram con un tiempo límite: si nadie contesta, queda marcado como SIN RESPUESTA. Registra todo en la planilla y avisa por Telegram si algo falla.",
      tech: ["n8n", "Claude", "Google Sheets", "Telegram"],
      demo: "",
      codigo: "https://github.com/felixmasera/n8n-payment-receipt-agent",
      imagen: "",
    },
    {
      titulo: "Penny",
      anio: "2026",
      resumen: "Web app y bot de Telegram para mis finanzas personales.",
      descripcion: "Registra gastos a partir de un texto o de la foto del ticket, los guarda en Google Sheets y muestra mi cartera de IOL en vivo. La uso todos los días.",
      tech: ["Telegram", "Google Sheets", "IA", "IOL"],
      demo: "",
      codigo: "",
      imagen: "assets/penny-1.webp",
      imagenes: ["assets/penny-1.webp", "assets/penny-2.webp"], // varias fotos: se pasan con las flechas
    },
    {
      titulo: "VinosAgrelo",
      anio: "",
      resumen: "Ventas, gastos, stock y caja de un negocio de vinos, desde Telegram a Google Sheets.",
      descripcion: "Bot de Telegram para un negocio de vinos, en uso real. Menú con botones o texto libre; cada venta, gasto o consignación actualiza una Google Sheet (ventas, stock, deudas, caja, resumen) con Apps Script, y se puede deshacer.",
      tech: ["Telegram", "Google Sheets", "Apps Script"],
      demo: "",
      codigo: "",
      imagen: "",
    },
    {
      titulo: "Bot de WhatsApp para peluquería",
      anio: "2026",
      resumen: "Demo: saca turnos por especialista desde WhatsApp.",
      descripcion: "El cliente pide turno por WhatsApp, elige especialista y el bot reserva en Google Calendar según la disponibilidad de cada uno. Armado como demo.",
      tech: ["WhatsApp", "Google Calendar", "IA"],
      demo: "",
      codigo: "",
      imagen: "assets/peluqueria-1.webp",
    },
    {
      titulo: "Agente Diario",
      anio: "2026",
      resumen: "Newsletter en español sobre IA que operó un agente de IA de punta a punta (octubre de 2026).",
      descripcion: "Newsletter diario en español sobre IA, agentes y vibecoding, que operó un agente de IA de punta a punta (investigación, redacción, publicación y X) durante octubre de 2026. Al 21/10/2026: 7 ediciones, 66,7% de apertura en la #7 y más de 140 posts en X.",
      tech: ["beehiiv", "n8n", "X", "Gumroad", "Agentes de IA"],
      demo: "https://agentediario.beehiiv.com",
      codigo: "",
      links: [ // links extra que muestra la terminal
        { texto: "x.com/AgenteDiario", url: "https://x.com/AgenteDiario" },
        { texto: "agentediario.gumroad.com", url: "https://agentediario.gumroad.com" },
      ],
      imagen: "",
    },
    {
      titulo: "Agente investigador multiagente",
      anio: "",
      resumen: "Investiga un negocio en la web y devuelve su perfil, guardado en Google Sheets.",
      descripcion: "Un agente de n8n que busca información de un negocio en la web, arma un perfil y lo guarda en Google Sheets. Funciona solo o como subagente dentro de un orquestador multiagente que le delega la investigación.",
      tech: ["n8n", "Agentes de IA", "Multiagente", "Google Sheets"],
      demo: "",
      codigo: "",
      imagen: "",
    },
    {
      titulo: "Clasificador de mesa de ayuda con RAG",
      anio: "",
      resumen: "Responde consultas desde una base de conocimiento o las escala a una persona.",
      descripcion: "Un flujo de n8n que clasifica cada consulta: si la respuesta está en la base de conocimiento (en Google Sheets) contesta con RAG, y si no, la escala a una persona. Cada caso queda registrado.",
      tech: ["n8n", "RAG", "IA", "Google Sheets"],
      demo: "",
      codigo: "",
      imagen: "",
    },
    {
      titulo: "Agente de reservas para una bodega",
      anio: "",
      resumen: "Ayuda a turistas a elegir y reservar una experiencia en una bodega.",
      descripcion: "Recomienda la experiencia que mejor encaja con cada turista, verifica que la fecha esté disponible y, una vez confirmada la reserva, prepara los mensajes de WhatsApp y de email.",
      tech: ["Agentes de IA", "WhatsApp", "Email"],
      demo: "",
      codigo: "",
      imagen: "",
    },
  ],

  // nivel: 0 a 100 (modesto, a ajustar por Felix)
  habilidades: [
    { grupo: "AUTOMATIZACIÓN", items: [
      { nombre: "n8n", nivel: 80 },
      { nombre: "Google Apps Script", nivel: 70 },
      { nombre: "Bots de Telegram", nivel: 80 },
      { nombre: "Bots de WhatsApp", nivel: 70 },
      { nombre: "Make / Zapier", nivel: 30 },
      { nombre: "Webhooks / APIs REST", nivel: 70 },
    ]},
    { grupo: "IA", items: [
      { nombre: "Agentes de IA", nivel: 80 },
      { nombre: "Claude / APIs de IA", nivel: 80 },
      { nombre: "Prompts", nivel: 80 },
      { nombre: "RAG", nivel: 60 },
      { nombre: "Multiagente", nivel: 50 },
    ]},
    { grupo: "DATOS", items: [
      { nombre: "Python", nivel: 55 },
      { nombre: "Google Sheets / Excel", nivel: 75 },
      { nombre: "OCR", nivel: 50 },
      { nombre: "Airtable", nivel: 40 },
      { nombre: "Extracción de PDFs", nivel: 80 },
    ]},
    { grupo: "CONFIABILIDAD", items: [
      { nombre: "Manejo de errores y alertas", nivel: 80 },
      { nombre: "Aprobación humana", nivel: 80 },
    ]},
  ],

  // CV que muestra la terminal con "cv" (el PDF se arma aparte desde cv/cv-es.html)
  cv: {
    titulo: "Automatización e IA: agentes y flujos con n8n",
    idiomas: "Español (nativo) · Inglés (B2) · Portugués (básico)",
    trabajos: [
      { puesto: "Automatización de back office", lugar: "Masera y Asociados", periodo: "2023 – actualidad", detalle: "Extracción de datos de PDFs, reportes y alertas automáticas; motor de extracción bancaria en producción." },
      { puesto: "Automatizaciones freelance (n8n · Apps Script · IA)", lugar: "Remoto", periodo: "2025 – actualidad", detalle: "Bots de Telegram en uso real (VinosAgrelo, Penny) y flujos n8n con Google Sheets y Gmail, con registro y alertas." },
      { puesto: "Administrativo", lugar: "Masera y Asociados", periodo: "2013 – 2019" },
    ],
    formacion: [
      "AI Automation — Soy Henry (en curso)",
      "Python (52 h, top 10 del curso) y Ciberseguridad — Coderhouse",
      "Tecnicatura en Diseño y Animación Digital — Universidad Siglo 21 (2018)",
      "Bachiller Bilingüe — Colegio San Nicolás / Colegio Los Olivos, Mendoza",
    ],
    // "git log": la carrera como historial de commits (de lo más nuevo a lo más viejo)
    historial: [
      { anio: "hoy", tipo: "feat", texto: "agentes de IA con aprobación humana · template aprobado en la galería oficial de n8n" },
      { anio: "2025", tipo: "feat", texto: "automatizaciones freelance: bots de Telegram en uso real y flujos n8n" },
      { anio: "2025", tipo: "feat", texto: "motor de extracción bancaria en producción" },
      { anio: "2023", tipo: "feat", texto: "automatización de back office en Masera y Asociados" },
      { anio: "2018", tipo: "docs", texto: "tecnicatura en diseño y animación digital (Siglo 21)" },
      { anio: "2013", tipo: "init", texto: "primer trabajo en back office (Masera y Asociados)" },
    ],
  },

  contacto: {
    email: "", // vacío = el mail no aparece en la página: los mensajes llegan por el formulario (Netlify Forms)
    github: "https://github.com/felixmasera",
    linkedin: "https://www.linkedin.com/in/felix-masera-5a8928152",
    cv: "assets/CV_Felix_Masera_ES.pdf",
    cvEn: "assets/CV_Felix_Masera_EN.pdf", // CV corto en inglés
  },
  // Fiverr: https://www.fiverr.com/felixmasera (contacto no tiene campo propio; va en el texto de la pizza)

  /* ---------- OBJETOS DEL CUARTO ---------- */

  // Caja de pizza → abre CONTACTO con este mensaje
  pizza: {
    titulo: "PEDÍ TU AUTOMATIZACIÓN",
    texto: "¿Tenés una tarea repetitiva que te come horas? Contame y vemos cómo automatizarla. También estoy en Fiverr: fiverr.com/felixmasera",
  },

  // Game Boy → CV en miniatura (usa nombre, rol, experiencia y habilidades de arriba)
  gameboy: {
    titulo: "CV.GB",
  },

  // Cómic del piso → un caso de estudio contado como historieta (4 a 6 viñetas)
  historieta: {
    titulo: "LA AVENTURA DEL MOTOR BANCARIO",
    vinetas: [
      { titulo: "EL PROBLEMA", texto: "Cada mes había que pasar a mano los movimientos de extractos bancarios, cada banco con su propio formato.", icono: "😩" },
      { titulo: "LA IDEA", texto: "¿Y si un programa lee el PDF, entiende cada movimiento y lo manda a su cuenta?", icono: "💡" },
      { titulo: "MANOS A LA OBRA", texto: "OCR, un parser por banco y un diccionario que aprende de cada corrección. Los datos se anonimizan antes de pasar por IA.", icono: "🛠️" },
      { titulo: "¡POW!", texto: "No todo se puede adivinar: lo dudoso (menos de 0,85 de confianza) va a una hoja para que lo revise una persona.", icono: "💥" },
      { titulo: "EL FINAL", texto: "Excel ordenado, saldos controlados y 26 tests en verde. Ya se usa en varias empresas del estudio. FIN.", icono: "🏆" },
    ],
  },

  // Sección secreta (se abre con ↑↑↓↓←→←→ B A)
  secretos: [
    { titulo: "GDEMU en Dreamcast", anio: "2025", descripcion: "Le soldé un GDEMU a una Dreamcast: reemplaza el lector óptico y carga los juegos desde una tarjeta SD.", tech: ["Retro", "Soldadura"] },
    { titulo: "PS1 reparadas", anio: "2025", descripcion: "Reparo consolas PlayStation 1.", tech: ["Retro", "Electrónica"] },
  ],

  // Monstruito: el agente de la compu vieja
  agente: {
    nombre: "MONSTRUITO",
    saludo: "¡Hola! Soy Monstruito, el asistente de este cuarto. Preguntame qué hace Felix, en qué proyectos trabajó o cómo contactarlo.",
    // Si el sitio está en Netlify con la función de IA, se usa esta ruta.
    // Sin servidor, Monstruito responde solo con lo que está en este archivo.
    endpoint: "/api/chat",
  },

  // Clima de la ventana: muestra el clima real de esta ciudad (lluvia, tormenta, nublado, niebla…).
  // Coordenadas: buscá tu ciudad en Google Maps, click derecho → copiá latitud y longitud.
  // Para probar un clima: agregá ?clima=lluvia (o tormenta, llovizna, nublado, niebla, despejado) a la URL.
  clima: {
    ciudad: "Mendoza",
    lat: -32.89,
    lon: -68.83,
  },

  // Récords del arcade: se guardan online si existe esta ruta (Netlify), si no en el navegador
  arcade: {
    endpoint: "/api/scores",
  },
};
