import mongoose from "mongoose";
import { mongoSettings } from "../config/mongodb.js";
import logger from "../logger.js";
import healthState from "../utils/healthState.js";


/**
 *
 * @type {import("mongoose").Mongoose}
 */
export let mongooseClient = null;
export async function initializeMongoose() {
  try {
    const uri =
      `mongodb://${encodeURIComponent(mongoSettings.username)}:${encodeURIComponent(mongoSettings.password)}` +
      `@${mongoSettings.host}:${mongoSettings.port}/${mongoSettings.database}` +
      `?authSource=${mongoSettings.database}`;

    console.log("[MongoDB] Connecting to:", uri);

    mongooseClient = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });

    healthState.mongo = true;
    healthState.lastError = null;

    console.log("[MongoDB] Connected successfully");
    logger.info("[MongoDB Client]: Connected successfully");
  } catch (error) {
    healthState.mongo = false;
    healthState.lastError = `[MongoDB] ${error.message}`;

    console.error("[MongoDB] Connection error:", error);
    logger.error("[MongoDB Client]: Connection error: " + error);
    throw error;
  }
}

mongoose.connection.on("connected", () => {
  healthState.mongo = true;
});

mongoose.connection.on("disconnected", () => {
  healthState.mongo = false;
});

mongoose.connection.on("error", (error) => {
  healthState.mongo = false;
  healthState.lastError = `[MongoDB] ${error.message}`;
});
