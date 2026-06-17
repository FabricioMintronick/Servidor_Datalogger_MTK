import express from "express";
import healthState from "../utils/healthState.js";

const router = express.Router();

router.get("/", (req, res) => {
  const status =
    healthState.mongo &&
    healthState.redis &&
    healthState.mqtt &&
    healthState.subscribed
      ? "ready"
      : "degraded";

  const httpCode = status === "ready" ? 200 : 503;

  res.status(httpCode).json({
    status,
    startedAt: healthState.startedAt,
    mongo: healthState.mongo,
    redis: healthState.redis,
    mqtt: healthState.mqtt,
    subscribed: healthState.subscribed,
    subscribed_ok: healthState.subscribed_ok,
    subscribed_fail: healthState.subscribed_fail,
    lastError: healthState.lastError,
    now: new Date().toISOString(),
  });
});

export default router;
