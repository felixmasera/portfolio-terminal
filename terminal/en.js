/* Textos en inglés para "lang en" de la terminal. Los proyectos se buscan por su título en data.js:
   si un proyecto nuevo no está acá, se muestra en castellano. */
window.PORTFOLIO_EN = {
  bio: [
    "Hi, I'm Felix. I automate back-office processes at a real company (data extraction from PDFs, reports, alerts) and, since 2025, I build freelance automations: Telegram and WhatsApp bots, n8n and Apps Script workflows, and Python tools. Since 30 December 2026 I am a verified n8n creator (Agente Diario), with 3 official templates in the gallery.",
    "I build with the help of AI (Claude): I design the solution, build it, test it and put it into production. Nothing is submitted or paid out without human validation, everything is tested on copies, and data is anonymized before going through AI.",
    "Away from the computer I'm into retro: I repair PlayStation 1 consoles and installed a GDEMU in my Dreamcast.",
  ],
  ubicacion: "Mendoza, Argentina",
  disponibilidad: "4 h/day, Monday to Friday · Mendoza (UTC-3)",
  destacado: "Verified n8n creator, with 3 official templates in the gallery",
  destacadoTemplates: [
    "bank statement PDFs to Google Sheets",
    "NPS feedback triage",
    "WhatsApp maintenance tickets with Claude and Google Sheets",
  ],
  grupos: { "AUTOMATIZACIÓN": "AUTOMATION", "IA": "AI", "DATOS": "DATA", "CONFIABILIDAD": "RELIABILITY" },
  // experiencia.txt en inglés (por "puesto" en data.js)
  experiencia: {
    "Automatización de back office": { puesto: "Back-office automation", periodo: "Now", detalle: "Data extraction from PDFs, automated reports and alerts, and the bank statement extraction engine in production." },
    "Automatización freelance": { puesto: "Freelance automation", lugar: "Remote", periodo: "2025 — now", detalle: "Custom Telegram and WhatsApp bots and n8n and Apps Script workflows. E.g.: a wine bot (sales, expenses and stock in Sheets) and a demo of automatic due-date alerts and reminders (Sheet + Gmail + log). Verified n8n creator, with 3 official templates in the gallery." },
    "Automatización con IA": { puesto: "AI Automation", periodo: "In progress", detalle: "Training in automation with artificial intelligence." },
    "Python": { detalle: "52-hour course (13 weeks). Top 10 of the class." },
    "Ciberseguridad": { puesto: "Cybersecurity", detalle: "30-hour course (8 weeks), certified by Delta Protect." },
  },
  habilidades: {
    "Bots de Telegram": "Telegram bots",
    "Bots de WhatsApp": "WhatsApp bots",
    "Webhooks / APIs REST": "Webhooks / REST APIs",
    "Agentes de IA": "AI agents",
    "Claude / APIs de IA": "Claude / AI APIs",
    "Multiagente": "Multi-agent",
    "Extracción de PDFs": "PDF extraction",
    "Manejo de errores y alertas": "Error handling & alerts",
    "Aprobación humana": "Human approval",
  },
  proyectos: {
    "Motor de extracción bancaria": {
      titulo: "Bank statement extraction engine",
      resumen: "In production: turns PDF bank statements from different banks into classified accounting entries.",
      descripcion: "OCR plus one parser per bank. Each transaction is classified with a description→account dictionary that learns from corrections (fuzzy matching). Anything below 0.85 confidence goes to a human review sheet. Data is anonymized before any AI use, and balances are checked to reconcile. Version 3, still in testing, adds a summary of bank charges by category (taxes, fees, VAT, withholdings), a balanced journal entry proposal and reconciliation against the ledger with outstanding checks. It runs in production in a real back office, processing statements for about 25 of ~100 companies, tested with 2025 and 2026 statements. 26 automated tests. The engine is private; a version built with n8n and Gemini is an official template in the n8n gallery.",
    },
    "Agente revisor de comprobantes": {
      titulo: "Payment receipt review agent",
      resumen: "Checks payment receipts against expected payments and asks for approval on Telegram.",
      descripcion: "An n8n workflow with Claude reads each receipt and matches it against the expected payments in Google Sheets. Then it asks for approval on Telegram with a time limit: if nobody answers, it is marked as NO RESPONSE. Everything is logged in the sheet, and errors are reported on Telegram.",
    },
    "Penny": {
      titulo: "Penny",
      resumen: "Web app and Telegram bot for my personal finances.",
      descripcion: "Logs expenses from a text message or a photo of the receipt, saves them in Google Sheets and shows my IOL portfolio live. I use it every day.",
    },
    "Bot de WhatsApp para peluquería": {
      titulo: "WhatsApp bot for a hair salon",
      resumen: "Demo: books appointments by stylist from WhatsApp.",
      descripcion: "The customer asks for an appointment on WhatsApp, picks a stylist and the bot books it in Google Calendar based on each one's availability. Built as a demo.",
    },
    "Agente Diario": {
      titulo: "Agente Diario",
      resumen: "Spanish-language AI newsletter run end to end by an AI agent (October 2026).",
      descripcion: "Daily Spanish-language newsletter about AI, agents and vibe coding, run end to end by an AI agent (research, writing, publishing and X) during October 2026.",
    },
    "VinosAgrelo": {
      titulo: "VinosAgrelo",
      resumen: "Sales, expenses, stock and cash for a wine business, from Telegram to Google Sheets.",
      descripcion: "Telegram bot for a wine business, in real use. Button menu or free text; every sale, expense or consignment updates a Google Sheet (sales, stock, debts, cash, summary) through Apps Script, and can be undone.",
    },
    "Agente investigador multiagente": {
      titulo: "Multi-agent research agent",
      resumen: "Researches a business on the web and returns its profile, saved in Google Sheets.",
      descripcion: "An n8n agent that looks up a business on the web, builds a profile and saves it in Google Sheets. It works on its own or as a sub-agent inside a multi-agent orchestrator that delegates the research to it.",
    },
    "Clasificador de mesa de ayuda con RAG": {
      titulo: "Help desk classifier with RAG",
      resumen: "Answers questions from a knowledge base or escalates them to a person.",
      descripcion: "An n8n workflow that classifies each request: if the answer is in the knowledge base (in Google Sheets) it replies using RAG; if not, it escalates to a person. Every case is logged.",
    },
    "Agente de reservas para una bodega": {
      titulo: "Booking agent for a winery",
      resumen: "Demo: helps tourists choose and book an experience at a winery.",
      descripcion: "Recommends the experience that best fits each tourist, checks that the date is available and, once the booking is confirmed, prepares the WhatsApp and email messages. Built as a demo.",
    },
    "Triage de feedback NPS": {
      titulo: "NPS feedback triage",
      resumen: "Official n8n template: classifies NPS feedback with Claude and routes it to Airtable, Gmail and Slack.",
      descripcion: "Official template in the n8n gallery. When NPS feedback arrives in Airtable, it looks up the customer in Postgres, Claude classifies and summarizes the comment, and the workflow routes the case to Airtable tables, sends Gmail messages, alerts Slack and logs everything in Google Sheets. Anything that cannot be classified is left for human review.",
    },
    "Triage de tickets de mantenimiento por WhatsApp": {
      titulo: "WhatsApp maintenance ticket triage",
      resumen: "Official n8n template: turns WhatsApp messages into tickets classified with Claude.",
      descripcion: "Official template in the n8n gallery. It takes WhatsApp messages (text, voice notes and photos), transcribes the audio, describes the photos with Claude and classifies category and urgency. The ticket is logged in Google Sheets, the team is alerted on Slack (and Gmail if it is urgent) and the sender gets a WhatsApp confirmation.",
    },
    "Flujo WhatsApp → Gmail": {
      titulo: "WhatsApp → Gmail workflow",
      resumen: "In real use: messages that reach a WhatsApp Business number are forwarded as emails to Gmail.",
      descripcion: "An n8n workflow, in real use, that takes every message reaching a WhatsApp Business number (Meta API) and forwards it as an email to Gmail.",
    },
    "Revisá tu publicación": {
      titulo: "Revisá tu publicación",
      resumen: "Listing check-up for Mercado Libre sellers.",
      descripcion: "A website for Mercado Libre sellers: they connect their account with Mercado Libre's official button (OAuth) and get a check-up of each listing, with a 0 to 100 score, what it's missing (title, photos, specs, description) and a new title and description.",
      tech: ["Mercado Libre API", "OAuth"],
    },
    "TabSnooze": {
      titulo: "TabSnooze",
      resumen: "Chrome extension that closes tabs and reopens them when you choose.",
      descripcion: "Snoozes tabs until later today, this week, someday or a daily routine, and reopens them on time. It has labels, an archive and quick rescheduling, in Spanish, English and Portuguese. Everything is stored in the browser, with no accounts or servers. Published on the Chrome Web Store.",
      tech: ["Chrome extension"],
    },
  },
  // CV en inglés para "cv" (mismo orden que cv en data.js)
  cv: {
    titulo: "Automation & AI: agents and n8n workflows",
    idiomas: "Spanish (native) · English (B2) · Portuguese (basic)",
    trabajos: [
      { puesto: "Back-office automation", lugar: "Masera y Asociados", periodo: "2023 – present", detalle: "Data extraction from PDFs, automated reports and alerts; bank statement extraction engine in production." },
      { puesto: "Freelance automation (n8n · Apps Script · AI)", lugar: "Remote", periodo: "2025 – present", detalle: "Telegram bots in real use (VinosAgrelo, Penny) and n8n workflows with Google Sheets and Gmail, with logging and alerts. Verified n8n creator, with 3 official templates." },
      { puesto: "Administrative assistant", lugar: "Masera y Asociados", periodo: "2013 – 2019" },
    ],
    formacion: [
      "AI Automation — Soy Henry (in progress)",
      "Python (52 h, top 10 of the class) and Cybersecurity — Coderhouse",
      "Digital Design and Animation degree — Universidad Siglo 21 (2018)",
      "Bilingual high school — Colegio San Nicolás / Colegio Los Olivos, Mendoza",
    ],
    historial: [
      { anio: "now", tipo: "feat", texto: "verified n8n creator · 3 official templates in the gallery" },
      { anio: "2025", tipo: "feat", texto: "freelance automation: Telegram bots in real use and n8n workflows" },
      { anio: "2025", tipo: "feat", texto: "bank statement extraction engine in production" },
      { anio: "2023", tipo: "feat", texto: "back-office automation at Masera y Asociados" },
      { anio: "2018", tipo: "docs", texto: "digital design and animation degree (Siglo 21)" },
      { anio: "2013", tipo: "init", texto: "first back-office job (Masera y Asociados)" },
    ],
  },
};
