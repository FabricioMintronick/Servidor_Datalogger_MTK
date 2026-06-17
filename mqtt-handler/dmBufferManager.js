import logger from "../logger.js";
import { DmDataModel } from "../models/data_dm.js";
import { parseDate } from "../utils/date.js";

const dmBuffer = [];
const MAX_DM_BUFFER_SIZE = 100;
const DM_BUFFER_FLUSH_INTERVAL = 1000;

export function addToDmBuffer({ customer, gateway, data }) {
  const copy = { customer, gateway, type: data.TYPE, hash: data.HASH, ...data };

  const ts = data.timestamp ?? data.TS ?? Date.now();
  copy.date = parseDate(ts);

  delete copy.TS;
  delete copy.TYPE;

  dmBuffer.push(copy);
}

export async function flushDmBuffer() {
  if (dmBuffer.length === 0) return;
  const batchRaw = dmBuffer.splice(0, MAX_DM_BUFFER_SIZE);

  const batch = batchRaw.filter(
    (it) => it.date instanceof Date && !isNaN(it.date)
  );

  try {
    if (batch.length > 0) {
      await DmDataModel.bulkWrite(
        batch.map((it) => ({
          updateOne: {
            filter: { hash: it.hash }, // upsert por hash
            update: { $set: { ...it } },
            upsert: true,
          },
        }))
      );
      //logger.info(`[DM BufferManager] Insertados ${batch.length} registros`);
    }
  } catch (err) {
    logger.error("[DM BufferManager] Error en bulkWrite", err);
  }
}

export function startDmBufferFlushInterval() {
  setInterval(flushDmBuffer, DM_BUFFER_FLUSH_INTERVAL);
}
