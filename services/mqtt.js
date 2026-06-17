import mqtt from "mqtt";
import fs from "fs/promises";
import logger from "../logger.js";
import { isEmpty, isNil } from "lodash-es";
import path from "path";
import { mqttSettings } from "../config/mqtt.js";
/**
 *
 * @type {import("mqtt").MqttClient}
 */
export let mqttClient = null;

function publishApiStatus(state, extra = {}) {
  try {
    if (!mqttClient) return;
    const payload = {
      api: process.env.PM2_NAME || "www",
      state,
      ts: Date.now(),
      ...extra,
    };
    mqttClient.publish("api/status", JSON.stringify(payload), { qos: 1, retain: true });
  } catch (e) {
    // no tires abajo la app por el status
  }
}

let hbTimer = null;

function startHeartbeat() {
  if (hbTimer) return;
  hbTimer = setInterval(() => {
    publishApiStatus("HEARTBEAT");
  }, 5000);
}


export async function initializeMQTT() {
  let mqttKeyFile = null;
  let mqttCertFile = null;
  let mqttCaFile = null;
  if (mqttSettings.use_tls) {
    mqttKeyFile = await fs.readFile(
      path.join(process.cwd(), "mqtt", "tls", mqttSettings.client_key_filename)
    );
    mqttCertFile = await fs.readFile(
      path.join(process.cwd(), "mqtt", "tls", mqttSettings.client_cert_filename)
    );
    mqttCaFile = await fs.readFile(
      path.join(process.cwd(), "mqtt", "tls", mqttSettings.ca_filename)
    );
  }

  try {
    mqttClient = await mqtt.connectAsync({
      hostname: mqttSettings.host,
      port: mqttSettings.port,
      username: mqttSettings.username,
      password: mqttSettings.password,
      key: mqttKeyFile,
      cert: mqttCertFile,
      ca: mqttCaFile,
      servername: mqttSettings.server_id,
      rejectUnauthorized: false,
      protocol: mqttSettings.protocol,
    });

    logger.info(
      `[MQTT Client]: Connected: to ${mqttSettings.host}:${mqttSettings.port}`
    );

    console.log("#API STATUS CONECTADO#");

    if (mqttSettings.use_tls) {
      logger.info(
        `[MQTT Client]: Connected: using TLS with client key: ${mqttSettings.client_key_filename}, client cert: ${mqttSettings.client_cert_filename}, CA: ${mqttSettings.ca_filename}`
      );
    }

    publishApiStatus("CONNECTED", { host: mqttSettings.host, port: mqttSettings.port });
    logger.info(`[API STATUS] CONNECTED host=${mqttSettings.host} port=${mqttSettings.port}`);

    mqttClient.on("close", () => {
      publishApiStatus("DISCONNECTED");
      logger.warn("[API STATUS] DISCONNECTED (mqtt close)");
    });

    mqttClient.on("reconnect", () => {
      publishApiStatus("RECONNECTING");
      logger.warn("[API STATUS] RECONNECTING");
    });

    mqttClient.on("error", (error) => {
      publishApiStatus("ERROR", { error: String(error) });
      logger.error(`[MQTT Client]: Connection Error: ${error}`);
      logger.error("[API STATUS] ERROR mqtt", String(error));
    });

  } catch (error) {
    logger.error("[MQTT Client]: Failed to initialize", error);
    throw error;
  }
}

export async function subscribeToTopics() {
  if (
    isNil(mqttSettings.topic_list_filename) ||
    isEmpty(mqttSettings.topic_list_filename)
  ) {
    logger.error("[MQTT Client]: No topic list file specified in settings");
    throw new Error("Cannot find MQTT topics file");
  }
  const topicsFile = await fs.readFile(
    path.join(process.cwd(), "mqtt", mqttSettings.topic_list_filename),
    "utf8"
  );

  //@type {Array<string>}
  let topics = null;
  try {
    topics = JSON.parse(topicsFile);
  } catch (err) {
    logger.error("[MQTT Client]: Error parsing topics file: " + err);
    throw new Error("Error parsing MQTT topics file");
  }

 let ok = 0;
  let fail = 0;

  for (const topic of topics) {
    try {
      await mqttClient.subscribeAsync(topic, { qos: 0 });
      ok++;
    } catch (err) {
      fail++;
      logger.error("[MQTT Client]: Error subscribing to " + topic + " " + err);
    }
  }
  publishApiStatus("READY", { subscribed_ok: ok, subscribed_fail: fail });
  logger.info(`[MQTT Client]: READY subscribed_ok=${ok} subscribed_fail=${fail}`);
logger.info(`[API STATUS] READY ok=${ok} fail=${fail}`);
  startHeartbeat();

console.log("#API STATUS READY#", ok, fail);
}
