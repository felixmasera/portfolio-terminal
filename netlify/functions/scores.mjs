// Récord del arcade compartido entre todos los visitantes (Netlify Blobs).
import { getStore } from "@netlify/blobs";

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

const limpiar = (s, max) => String(s || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max);

export default async (req) => {
  const store = getStore("arcade");
  const actual = (await store.get("record", { type: "json" })) || null;

  if (req.method === "GET") return json(actual || {});

  if (req.method === "POST") {
    let body;
    try {
      body = await req.json();
    } catch {
      return json({ error: "JSON inválido" }, 400);
    }
    const puntos = Math.floor(Number(body.puntos));
    // el juego dura 30 s: un puntaje enorme es trampa
    if (!Number.isFinite(puntos) || puntos <= 0 || puntos > 60000) return json({ error: "Puntaje inválido" }, 400);
    if (actual && puntos <= actual.puntos) return json(actual);

    const record = {
      nombre: limpiar(body.nombre, 10).toUpperCase() || "ANON",
      mensaje: limpiar(body.mensaje, 60),
      puntos,
      fecha: new Date().toISOString(),
    };
    await store.setJSON("record", record);
    return json(record);
  }

  return json({ error: "Método no permitido" }, 405);
};

export const config = { path: "/api/scores" };
