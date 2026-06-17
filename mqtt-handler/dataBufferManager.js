import logger from "../logger.js";
import { IotDataModel } from "../models/data.js";
import { parseDate } from "../utils/date.js";
import { mqttClient } from "../services/mqtt.js";

const buffer = [];
const kBuffer = [];

const MAX_BUFFER_SIZE = 100;
const FLUSH_INTERVAL = 1000;

export function addToDataBuffer({ customer, entity, gateway, data }) {
  const now = new Date();

  const copy = { gateway, name: entity, customer, ...data };

  // Fecha real del dato enviado por el gateway
  copy.date = parseDate(data.TS);

  // Fecha en que la API recibió/preparó el dato
  copy.received_at = now;

  // Tipo de origen
  copy.source = "U";

  delete copy.TS;

  buffer.push(copy);
}

export function addToKBuffer({ customer, entity, gateway, data }) {
  const now = new Date();
  const copy = { gateway, name: entity, customer, ...data };

 // Usar la fecha original del dato capturado en SQLite
  copy.date = parseDate(data.TS || data.date);

  // Fecha en que la API recibió el reenvío
  copy.received_at = now;

  // Tipo de origen
  copy.source = "K";

  // Quitar campos internos para mantener misma estructura que /U
  delete copy.TS;
  delete copy.TS_EPOCH;
  delete copy.TABLE_NAME;
  delete copy.DEVICE_ID;
  delete copy.SENT_AT;

  // Opcional: si quieres que Mongo quede idéntico a /U, también borra estos:
  //delete copy.LOCAL_ID;
  //delete copy.ID;

  kBuffer.push(copy);

}

export async function flushDataBuffer() {
  if (buffer.length === 0) return;

  const batch = buffer.splice(0, MAX_BUFFER_SIZE);
  try {
    await IotDataModel.insertMany(batch);
   // logger.info(`[BufferManager] Insertados ${batch.length} registros`);
  } catch (err) {
    logger.error("[BufferManager] Error en insertMany", err);
  }
}

export async function flushKBuffer() {
  if (kBuffer.length === 0) return;
  const batch = kBuffer.splice(0, MAX_BUFFER_SIZE);

try {
    for (const doc of batch) {

const result = await IotDataModel.updateOne(
  {
    gateway: doc.gateway,
    customer: doc.customer,
    name: doc.name,
    LOCAL_ID: doc.LOCAL_ID
  },
  {
    $setOnInsert: doc
  },
  {
    upsert: true
  }
);

mqttClient.publish(
  `${doc.customer}/${doc.gateway}/ACK/K`,
  JSON.stringify({
    status: "OK",
    STATUS: "OK",
    gateway: doc.gateway,
    table: doc.name,
    local_id: doc.LOCAL_ID,
    LOCAL_ID: doc.LOCAL_ID,
    ID: doc.ID,
    date: doc.date
  })
);

logger.info("[KBufferManager] ACK enviado", {
  topic: `${doc.customer}/${doc.gateway}/ACK/K`,
  table: doc.name,
  LOCAL_ID: doc.LOCAL_ID,
  matched: result.matchedCount,
  upserted: result.upsertedCount
});

    }

    logger.info(`[KBufferManager] Upsert OK ${batch.length} registros K`);
  } catch (err) {
    logger.error("[KBufferManager] Error en upsert K", err);
  }

}

export function startDataBufferFlushInterval() {
  setInterval(flushDataBuffer, FLUSH_INTERVAL);
}

export function startKBufferFlushInterval() {
  setInterval(flushKBuffer, FLUSH_INTERVAL);
}
