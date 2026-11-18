/* Textos en inglés para "lang en" de la terminal. Los proyectos se buscan por su título en data.js:
   si un proyecto nuevo no está acá, se muestra en castellano. */
window.PORTFOLIO_EN = {
  bio: [
    "Hi, I'm Felix. I automate back-office processes at a real company (data extraction from PDFs, reports, alerts) and, since 2025, I build freelance automations: Telegram and WhatsApp bots, n8n and Apps Script workflows, and Python tools.",
    "I build with the help of AI (Claude): I design the solution, build it, test it and put it into production. Nothing is delivered or billed without human validation, everything is tested on copies, and data is anonymized before going through AI.",
    "Away from the computer I'm into retro: I repair PlayStation 1 consoles and installed a GDEMU in my Dreamcast.",
  ],
  ubicacion: "Mendoza, Argentina",
  grupos: { "AUTOMATIZACIÓN": "AUTOMATION", "IA": "AI", "DATOS": "DATA", "CONFIABILIDAD": "RELIABILITY" },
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
      descripcion: "OCR plus one parser per bank. Each transaction is classified with a description→account dictionary that learns from corrections (fuzzy matching). Anything below 0.85 confidence goes to a human review sheet. Data is anonymized before any AI use, and balances are checked to reconcile. Version 3, still in testing, adds a summary of bank charges by category (taxes, fees, VAT, withholdings), a balanced journal entry proposal and reconciliation against the ledger with outstanding checks. It is in production for about 25 of the firm's ~100 companies, tested with 2025 and 2026 statements. 26 automated tests. Private project: the code is not published.",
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
      resumen: "Free newsletter in Spanish: \"vibe code without breaking anything\".",
      descripcion: "Tips so anyone, even non-programmers, can build safely with AI. An AI agent runs it end to end: it researches, writes, publishes every weekday and grows on X. As of 10/21/2026: 7 issues, 66.7% open rate on #7, 140+ posts on X and one reply with ~3,660 views. One of its n8n workflows is approved in the official gallery (n8n.io/workflows/21114). X account: x.com/AgenteDiario.",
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
      resumen: "Helps tourists choose and book an experience at a winery.",
      descripcion: "Recommends the experience that best fits each tourist, checks that the date is available and, once the booking is confirmed, prepares the WhatsApp and email messages.",
    },
  },
};
