// Mantta · Función de Vercel para las fotos (va en la carpeta api/ del proyecto).
// Firma las subidas a Cloudinary y borra fotos, sin exponer la clave secreta.
// Solo responde a usuarios con sesión iniciada en Mantta.
//
// Variables de entorno en Vercel (Settings > Environment Variables):
//   CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
//   SUPABASE_URL, SUPABASE_ANON_KEY  (la clave pública "anon", NO la service_role)
import crypto from "node:crypto";

const env = (...ks) => ks.map((k) => process.env[k]).find(Boolean);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function firmar(params, secret) {
  const base = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  return crypto.createHash("sha1").update(base + secret).digest("hex");
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Método no permitido" });

  const CLOUD = env("CLOUDINARY_CLOUD_NAME");
  const KEY = env("CLOUDINARY_API_KEY");
  const SECRET = env("CLOUDINARY_API_SECRET");
  const SB_URL = env("SUPABASE_URL", "VITE_SUPABASE_URL");
  const SB_ANON = env("SUPABASE_ANON_KEY", "VITE_SUPABASE_ANON_KEY");
  if (!CLOUD || !KEY || !SECRET || !SB_URL || !SB_ANON) {
    return res.status(500).json({ error: "Faltan variables de entorno en Vercel (Cloudinary o Supabase)." });
  }

  // 1) ¿Quién llama? Se valida la sesión de Supabase del usuario
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ error: "Sin sesión" });
  const h = { apikey: SB_ANON, Authorization: `Bearer ${token}` };
  let user, perfil;
  try {
    const ur = await fetch(`${SB_URL}/auth/v1/user`, { headers: h });
    if (!ur.ok) return res.status(401).json({ error: "Sesión no válida" });
    user = await ur.json();
    const pr = await fetch(`${SB_URL}/rest/v1/perfiles?id=eq.${user.id}&select=rol,org_id`, { headers: h });
    perfil = (await pr.json())[0];
  } catch (e) {
    return res.status(502).json({ error: "No se pudo verificar la sesión" });
  }
  if (!perfil || !perfil.org_id) return res.status(403).json({ error: "Usuario sin empresa asignada" });

  let body = req.body || {};
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `mantta/${perfil.org_id}`;

  // 2) Firmar una subida (cada empresa sube a su propia carpeta)
  if (body.accion === "firmar") {
    const params = { folder, timestamp };
    return res.status(200).json({ cloudName: CLOUD, apiKey: KEY, folder, timestamp, signature: firmar(params, SECRET) });
  }

  // 3) Borrar una foto de Cloudinary (mismas reglas que en Supabase)
  if (body.accion === "borrar") {
    const id = String(body.id || "");
    if (!UUID.test(id)) return res.status(400).json({ error: "Id no válido" });
    let foto;
    try {
      const fr = await fetch(`${SB_URL}/rest/v1/fotos?id=eq.${id}&select=public_id,autor,creado`, { headers: h });
      foto = (await fr.json())[0];
    } catch (e) {
      return res.status(502).json({ error: "No se pudo leer la foto" });
    }
    if (!foto) return res.status(404).json({ error: "Foto no encontrada" });
    const esJefe = perfil.rol === "admin" || perfil.rol === "jefe";
    const propiaReciente = foto.autor === user.id && Date.now() - new Date(foto.creado).getTime() < 24 * 3600 * 1000;
    if (!esJefe && !propiaReciente) return res.status(403).json({ error: "No puedes borrar esta foto" });
    if (!String(foto.public_id).startsWith(folder + "/")) return res.status(403).json({ error: "La foto no es de tu empresa" });

    const params = { public_id: foto.public_id, timestamp };
    const form = new URLSearchParams({ ...params, api_key: KEY, signature: firmar(params, SECRET) });
    try {
      const dr = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/destroy`, { method: "POST", body: form });
      const dj = await dr.json();
      return res.status(200).json({ ok: dj.result === "ok" || dj.result === "not found" });
    } catch (e) {
      return res.status(502).json({ error: "Cloudinary no respondió" });
    }
  }

  return res.status(400).json({ error: "Acción no válida" });
}
