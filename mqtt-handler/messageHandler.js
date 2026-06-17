import { parseInt, toNumber } from "lodash-es";
import logger from "../logger.js";
import { redisClient } from "../services/redis.js";
import { io } from "../services/socketio.js";
import { addToDataBuffer, addToKBuffer } from "./dataBufferManager.js";
import { addToDmBuffer } from "./dmBufferManager.js";
import { shouldProcess } from "./redisThrottle.js";
import { mqttClient } from "../services/mqtt.js";
import { analyzeDm1Error } from "./dmAnalyzer.js";
import crypto from "crypto";

async function touchGateway(cliente, gateway, topic, value = null) {
  try {
    const key = `GW_STATUS:${cliente}:${gateway}`;
    const now = Date.now();
    // 1) Prepara el update
    const update = {
      lastSeen: now,
      lastTopic: topic,
    };
    // 2) Si llega LOCATION, guarda ultima ubicacion conocida
    const parts = topic.split("/");
    const entidad = parts[2]; // 1/<GW>/<ENTIDAD>/<ACCION>
    if (entidad === "LOCATION" && value && typeof value === "object") {
      const lat = value.LATITUDE ?? value.latitude;
      const lon = value.LONGITUDE ?? value.longitude;
      const alt = value.ALTITUDE ?? value.altitude;
      if (lat != null) update.lastLat = String(lat);
      if (lon != null) update.lastLon = String(lon);
      if (alt != null) update.lastAlt = String(alt);

      const ts = value.TS ?? value.ts ?? value.date;
      if (ts != null) update.lastLocationTs = String(ts);
    }
    // 3) Guarda todo en Redis (una sola operaci�n)
    await redisClient.hSet(key, update);
    // 4) TTL para limpieza autom�tica
    await redisClient.expire(key, 60 * 60 * 24 * 7);
  } catch (err) {
    logger.warn("[GW_STATUS] No se pudo actualizar lastSeen/loc", err);
  }
}

function normalizeDm1(data) {
  const d = { ...data };
  // Mayúsculas -> minúsculas
  if (d.SPN != null) d.spn = Number(d.SPN);
  if (d.FMI != null) d.fmi = Number(d.FMI);
  if (d.OC != null) d.oc = Number(d.OC);
  if (d.CM != null) d.cm = Number(d.CM);
  if (d.PROTECT != null) d.protectLamp = Number(d.PROTECT);
  if (d.AMBER != null) d.amberLamp = Number(d.AMBER);
  if (d.RED != null) d.redLamp = Number(d.RED);
  if (d.MALFUNCTION != null) d.malfunctionLamp = Number(d.MALFUNCTION);
  if (d["F/C"] != null) d.fc = String(d["F/C"]);
  if (d.ECU != null) d.ecu = String(d.ECU);

  // timestamp uniforme
  if (!d.timestamp && d.TS) d.timestamp = d.TS;

  // HASH si falta
  if (!d.HASH) {
    const base = `${d.ecu ?? ""}/${d.spn ?? ""}/${d.fmi ?? ""}/${d.cm ?? ""}`;
    d.HASH = crypto.createHash("sha256").update(base).digest("hex");
  }
  return d;
}

export async function handleMessage(topic, payload) {
  const [CLIENTE, GATEWAY, ENTIDAD, ACCION] = topic.split("/");

const key = `${CLIENTE}/${GATEWAY}/${ENTIDAD}/${ACCION}`;
const now = Date.now();

globalThis.__lastRx = globalThis.__lastRx || {};

const last = globalThis.__lastRx[key];
globalThis.__lastRx[key] = now;

if (last) {
  logger.info("[MQTT RX INTERVAL]", {
    topic,
    diff_s: (now - last) / 1000
  });
}


logger.info("[MQTT RX]", {
  topic,
  CLIENTE,
  GATEWAY,
  ENTIDAD,
  ACCION,
});

  let value;
  try {
    value = JSON.parse(payload.toString());
  } catch {
    logger.warn("[MQTT] Payload inválido", payload.toString());
    return;
  }

  await touchGateway(CLIENTE, GATEWAY, topic, value);

  switch (ACCION) {
    case "U":
      if (await shouldProcess(CLIENTE, GATEWAY, topic)) {
        addToDataBuffer({
          customer: parseInt(CLIENTE),
          gateway: GATEWAY,
          entity: ENTIDAD,
          data: value,
        });
      }
      break;
    case "K":
      addToKBuffer({
        gateway: GATEWAY,
        customer: parseInt(CLIENTE),
        entity: ENTIDAD,
        data: value,
      });
      break;

    case "R":
      io.to(CLIENTE).compress(true).timeout(10).emit(topic, value);
      break;
    case "H":
      await redisClient.json.set(topic, ".", value);
      break;

    case "D": {
      // payload recibido de Node-RED
//      let raw = value;

      // Normalizar llaves a minúsculas
  //    const normalized = {};
    //  Object.keys(raw).forEach((k) => {
      //  normalized[k.toLowerCase()] = raw[k];
//      });

//      addToDmBuffer({
  //      gateway: GATEWAY,
    //    customer: parseInt(CLIENTE),
      //  data: normalized,
//      });

  //    analyzeDm1Error({
    //    gateway: GATEWAY,
      //  customer: parseInt(CLIENTE),
//        data: normalized,
  //    });

    //  io.to(CLIENTE).compress(true).timeout(10).emit(topic, normalized);

//      logger.info(
  //      `[MQTT][DM1 RX] topic=${topic} data=${JSON.stringify(normalized)}`
    //  );
      break;
    }

    case "DOWNLOAD":
      if (value.ITEM === "RECIPIENTS") {
        const response = ["51901926735", "51915125896"];
        mqttClient.publish(
          `${CLIENTE}/${GATEWAY}/SETTINGS/UPLOAD`,
          JSON.stringify({
            ITEM: "RECIPIENTS",
            VALUE: response,
            STATUS: "OK",
          })
        );
      }
      break;
  }
}
