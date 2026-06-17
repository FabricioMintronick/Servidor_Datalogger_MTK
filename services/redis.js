import { createClient } from "redis";
import { redisConfig } from "../config/redis.js";
import logger from "../logger.js";
import healthState from "../utils/healthState.js"

/**
 *
 * @type {import("redis").RedisClientType}
 */
export let redisClient;

export async function initializeRedis() {
  redisClient = createClient({
    url: `redis://${redisConfig.host}:${redisConfig.port}`,
    username: redisConfig.username,
    password: redisConfig.password,
  });
redisClient.on("connect", () => {
    healthState.redis = true;
    healthState.lastError = null;
    logger.info("[REDIS Client]: Socket connected");
  });

  redisClient.on("ready", () => {
    healthState.redis = true;
    logger.info("[REDIS Client]: Ready");
  });

  redisClient.on("end", () => {
    healthState.redis = false;
    logger.warn("[REDIS Client]: Connection closed");
  });

  redisClient.on("reconnecting", () => {
    healthState.redis = false;
    logger.warn("[REDIS Client]: Reconnecting...");
  });

  redisClient.on("error", (error) => {
    healthState.redis = false;
    healthState.lastError = `[REDIS] ${error.message}`;
    logger.error("[REDIS Client]: Connection error: " + error);
  });

  try {
    await redisClient.connect();
    healthState.redis = true;
    healthState.lastError = null;
    logger.info("[REDIS Client]: Connected successfully");
    return redisClient;
  } catch (error) {
    healthState.redis = false;
    healthState.lastError = `[REDIS] ${error.message}`;
    logger.error("[REDIS Client]: Connection error: " + error);
    throw error;
  }
}
