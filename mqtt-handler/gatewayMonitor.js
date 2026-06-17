// api/mqtt-handler/gatewayMonitor.js
import { redisClient } from "../services/redis.js";
import logger from "../logger.js";
import { sendStatusMail } from "../services/mail.js";

const OFFLINE_THRESHOLD_MS =
  Number(process.env.GW_OFFLINE_MINUTES ?? 5) * 60 * 1000;

const CHECK_INTERVAL_MS =
  Number(process.env.GW_CHECK_INTERVAL_SEC ?? 60) * 1000;

// --- SCAN (no KEYS) ---
async function scanKeys(matchPattern) {
  const keys = [];
  let cursor = "0";
  do {
    const res = await redisClient.scan(cursor, { MATCH: matchPattern, COUNT: 200 });
    cursor = res.cursor;
    keys.push(...res.keys);
  } while (cursor !== "0");
  return keys;
}

function formatLocationBlock(data) {
  const lat = data.latitude || data.LATITUDE || "";
  const lon = data.longitude || data.LONGITUDE || "";
  const alt = data.altitude || data.ALTITUDE || "";
  const locTs = data.lastLocationTs || data.lastlocationts || data.locationTs || "";

  if (!lat || !lon) {
    return [
      "",
      "ultima ubicacion conocida: (no registrada aun en Redis)",
      "Nota: Redis solo tendra ubicacion si messageHandler/touchGateway guarda lat/lon cuando llega LOCATION.",
    ].join("\n");
  }

  const maps = `https://maps.google.com/?q=${lat},${lon}`;
  return [
    "",
    "ultima ubicacion conocida:",
    `- Lat/Lon: ${lat}, ${lon}`,
    alt ? `- Alt: ${alt}` : null,
    locTs ? `- TS: ${locTs}` : null,
    `- Maps: ${maps}`,
  ].filter(Boolean).join("\n");
}

async function checkGateways() {
  const ahora = Date.now();
  const keys = await scanKeys("GW_STATUS:*");

let changes = 0;
logger.info(`[MONITOR] tick keys=${keys.length} threshold_ms=${OFFLINE_THRESHOLD_MS} interval_ms=${CHECK_INTERVAL_MS}`);


  for (const key of keys) {

    const data = await redisClient.hGetAll(key);

    if (!data?.lastSeen) continue;

    const lastSeen = Number(data.lastSeen);
    const prevStatus = data.status || "UNKNOWN";
    const diff = ahora - lastSeen;
    const nuevoStatus = diff > OFFLINE_THRESHOLD_MS ? "DOWN" : "UP";
    // Solo enviamos si cambia

    if (nuevoStatus === prevStatus) continue;
    await redisClient.hSet(key, { status: nuevoStatus });
    changes++;

    const [, cliente, gateway] = key.split(":");

    const lastTopic = data.lastTopic || "-";

    const body = [

      `Cliente: ${cliente}`,

      `Gateway: ${gateway}`,

      `Estado: ${nuevoStatus === "DOWN" ? "OFFLINE" : "ONLINE"}`,

      "",

      `ultimo mensaje recibido: ${new Date(lastSeen).toISOString()}`,

      `Deteccion: ${new Date(ahora).toISOString()}`,

      `ultimo topico: ${lastTopic}`,

      formatLocationBlock(data),

      "",

      "Generado por: API Mintronick (monitor servidor)",

    ].join("\n");



    const subject =

      nuevoStatus === "DOWN"

        ? `[ALERTA] Gateway ${gateway} OFFLINE`

        : `[INFO] Gateway ${gateway} volvio ONLINE`;



    try {

      await sendStatusMail({ subject, text: body });

      if (nuevoStatus === "DOWN") {

        logger.warn(`[MONITOR] ${gateway} -> DOWN. Correo enviado.`);

      } else {

        logger.info(`[MONITOR] ${gateway} -> UP. Correo enviado.`);

      }

    } catch (e) {

      logger.error(`[MONITOR] Error enviando correo ${nuevoStatus} para ${gateway}`, e);

    }

  }
  logger.info(`[MONITOR] tick done changes=${changes}`);



}

export function startGatewayMonitor() {

  logger.info("[MONITOR] Iniciando monitor de gateways...");

 // correr una vez al iniciar

  checkGateways().catch((e) => logger.error("[MONITOR] Error inicial", e));

  setInterval(() => {

    checkGateways().catch((e) =>

      logger.error("[MONITOR] Error en checkGateways", e)

    );

  }, CHECK_INTERVAL_MS);

}
