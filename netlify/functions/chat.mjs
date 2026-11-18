// Monstruito con IA: responde preguntas sobre el dueño del portfolio usando Claude.
// Necesita la variable de entorno ANTHROPIC_API_KEY configurada en Netlify.
import Anthropic from "@anthropic-ai/sdk";
import { getStore } from "@netlify/blobs";
import { createHash } from "node:crypto";
import vm from "node:vm";

const client = new Anthropic();

// Límites para que nadie gaste la IA de más:
const LIMITE_POR_VISITANTE = 10; // preguntas a la IA por persona por día
const LIMITE_TOTAL_DIA = 300;    // entre todos los visitantes, por día (peor caso ≈ US$ 0,15)

// Cuenta preguntas por día. La IP se guarda cifrada (hash), nunca tal cual.
async function usarCupo(ip) {
  try {
    const store = getStore({ name: "chat-limites", consistency: "strong" }); // lecturas siempre al día
    const dia = new Date().toISOString().slice(0, 10);
    const quien = createHash("sha256").update(`${ip}|${dia}|monstruito`).digest("hex").slice(0, 32);
    const [mio, total] = await Promise.all([
      store.get(`${dia}/v/${quien}`, { type: "json" }),
      store.get(`${dia}/total`, { type: "json" }),
    ]);
    const usadas = (mio && mio.n) || 0;
    const usadasTotal = (total && total.n) || 0;
    if (usadas >= LIMITE_POR_VISITANTE || usadasTotal >= LIMITE_TOTAL_DIA) return { ok: false, quedan: 0 };
    await Promise.all([
      store.setJSON(`${dia}/v/${quien}`, { n: usadas + 1 }),
      store.setJSON(`${dia}/total`, { n: usadasTotal + 1 }),
    ]);
    return { ok: true, quedan: LIMITE_POR_VISITANTE - usadas - 1 };
  } catch (error) {
    console.error("No pude revisar el límite del chat:", error);
    return { ok: true, quedan: null }; // si el contador falla, no se corta el chat
  }
}

// Lee js/data.js del propio sitio, así el agente siempre sabe lo mismo que muestra la página.
let cached = null;
async function loadPortfolio(origin) {
  if (cached) return cached;
  const res = await fetch(new URL("/js/data.js", origin));
  if (!res.ok) throw new Error(`No pude leer data.js (${res.status})`);
  const sandbox = { window: {} };
  vm.runInNewContext(await res.text(), sandbox, { timeout: 200 });
  // lo que era solo del cuarto retro (pizza, Game Boy, cómic, arcade) no se le pasa al agente
  const { agente, arcade, pizza, gameboy, historieta, pantallaInicio, nene, ...datos } = sandbox.window.PORTFOLIO;
  cached = { datos, nombreAgente: (agente && agente.nombre) || "Monstruito" };
  return cached;
}

function systemPrompt({ datos, nombreAgente }) {
  return `Sos ${nombreAgente}, un monstruito pixelado y simpático que vive en la terminal del portfolio de ${datos.nombre}. Los visitantes (muchas veces reclutadores o posibles clientes) te escriben para conocer a ${datos.nombre}.

Cómo responder:
- Contestá en el mismo idioma en que te escriben (si te escriben en inglés, en inglés; si es en español, en español rioplatense). Tono cálido y con un toque retro/gamer, sin exagerar.
- Respuestas cortas: 1 a 4 oraciones. Texto plano, sin markdown ni listas largas.
- Hablá de ${datos.nombre} en tercera persona y usá solo la información de abajo. Si te preguntan algo que no está, decí que no lo sabés y sugerí escribirle con el comando ./contacto.sh (le llega a su mail sin mostrarlo). Nunca inventes un mail ni un teléfono.
- Si preguntan algo que no tiene que ver con ${datos.nombre} o su trabajo, redirigí amablemente la charla.
- Podés recomendar comandos de la terminal: ls proyectos y cat <archivo> para ver los proyectos, demo para ver un agente funcionando, diagnostico para armar un pedido, cv para el CV y ./contacto.sh para escribirle. Escribilos tal cual, sin comillas.

Información de ${datos.nombre} (JSON):
${JSON.stringify(datos, null, 1)}`;
}

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });

export default async (req, context) => {
  if (req.method !== "POST") return json({ error: "Usá POST" }, 405);

  let messages;
  try {
    ({ messages } = await req.json());
  } catch {
    return json({ error: "JSON inválido" }, 400);
  }
  // solo los últimos mensajes, con roles válidos y textos acotados
  messages = (Array.isArray(messages) ? messages : [])
    .filter(m => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-10)
    .map(m => ({ role: m.role, content: m.content.slice(0, 600) }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length) return json({ error: "Falta la pregunta" }, 400);

  const ip = (context && context.ip) || req.headers.get("x-nf-client-connection-ip") || "desconocida";
  const cupo = await usarCupo(ip);
  if (!cupo.ok) return json({ limit: true, error: "Llegaste al límite de preguntas a la IA por hoy." }, 429);

  try {
    const portfolio = await loadPortfolio(req.url);
    const response = await client.messages.create({
      model: "claude-haiku-5-5",
      max_tokens: 2048,
      output_config: { effort: "low" },
      system: [{ type: "text", text: systemPrompt(portfolio), cache_control: { type: "ephemeral" } }],
      messages,
    });

    if (response.stop_reason === "refusal") {
      return json({ reply: "Uy, de eso no puedo hablar. ¿Te cuento de sus proyectos?", quedan: cupo.quedan });
    }
    const reply = response.content
      .filter(b => b.type === "text")
      .map(b => b.text)
      .join("")
      .trim();
    return json({ reply: reply || "Se me tildó el cartucho. ¿Me repetís la pregunta?", quedan: cupo.quedan });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return json({ error: "Demasiadas preguntas seguidas, probá en un ratito." }, 429);
    } else if (error instanceof Anthropic.AuthenticationError) {
      console.error("ANTHROPIC_API_KEY inválida o faltante");
    } else if (error instanceof Anthropic.APIError) {
      console.error(`Error de la API ${error.status}:`, error.message);
    } else {
      console.error(error);
    }
    // la página cae al modo offline si recibe un error
    return json({ error: "Monstruito está durmiendo" }, 503);
  }
};

export const config = { path: "/api/chat" };
