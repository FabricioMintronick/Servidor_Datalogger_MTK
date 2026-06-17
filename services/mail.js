import { Resend } from "resend";
import logger from "../logger.js";

const provider = (process.env.MAIL_PROVIDER || "resend").toLowerCase();

function parseToList(toRaw) {
  return (toRaw || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function sendStatusMail({ subject, text }) {
  const to = parseToList(process.env.MAIL_TO);
  const from = process.env.MAIL_FROM;

  if (!to.length) {
    logger.warn("[MAIL] MAIL_TO vacio. No se enviara correo.");
    return { skipped: true };
  }

  if (!from) {
    throw new Error("MAIL_FROM no esta definido en .env");
  }

  if (provider !== "resend") {
    throw new Error(`MAIL_PROVIDER=${provider} no soportado en este servicio. Usa "resend".`);
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY no esta definido en .env");
  }

  const resend = new Resend(apiKey);
  try {
    const resp = await resend.emails.send({
      from,     // "email@dominio.com" o "Nombre <email@dominio.com>"
      to,       // array de emails
      subject,
      text,
    });
    logger.info(`[MAIL] Enviado via Resend. id=${resp?.data?.id || "?"}`);
    return resp;
  } catch (err) {
    // Resend suele devolver JSON con statusCode y message
    logger.error("[MAIL] Error enviando correo via Resend", err);
    throw err;
  }

}
