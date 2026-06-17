import { redisClient } from "../services/redis.js";

const MIN_INTERVAL = 1000;

export async function shouldProcess(customer, gateway, topic) {
  const now = Date.now();
  const lastTs = await redisClient.get("TS_" + topic);
  if (!lastTs || now - parseInt(lastTs) >= MIN_INTERVAL) {
    await redisClient.set("TS_" + topic, now);
    return true;
  }
  return false;
}
