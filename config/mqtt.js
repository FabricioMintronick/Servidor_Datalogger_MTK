import { isEmpty, toLower } from "lodash-es";
import { config as configenv } from "dotenv";
configenv();
const {
  MQTT_HOST = "",
  MQTT_PORT = 1883,
  MQTT_USERNAME = "",
  MQTT_PASSWORD = "",
  MQTT_SERVER_ID = "",
  MQTT_PROTOCOL = "mqtt",
  MQTT_USE_TLS = false,
  MQTT_CLIENT_KEY_FILENAME = "",
  MQTT_CLIENT_CERT_FILENAME = "",
  MQTT_CA_FILENAME = "",
  MQTT_TOPIC_LIST_FILENAME = "",
} = process.env;

if (isEmpty(MQTT_HOST)) {
  throw new Error(
    "Las variables MQTT_HOST, MQTT_PORT son requeridas para conectarse al broker MQTT."
  );
}

if (
  (MQTT_USE_TLS == "true" && isEmpty(MQTT_CLIENT_KEY_FILENAME)) ||
  (MQTT_USE_TLS == "true" && isEmpty(MQTT_CLIENT_CERT_FILENAME)) ||
  (MQTT_USE_TLS == "true" && isEmpty(MQTT_CA_FILENAME))
) {
  throw new Error(
    "Las variables MQTT_CLIENT_KEY_FILENAME, MQTT_CLIENT_CERT_FILENAME, MQTT_CA_FILENAME son requeridas para conectarse al broker MQTT si se usa TLS."
  );
}

export const mqttSettings = {
  host: MQTT_HOST,
  port: MQTT_PORT,
  username: MQTT_USERNAME,
  password: MQTT_PASSWORD,
  server_id: MQTT_SERVER_ID,
  protocol: MQTT_PROTOCOL,
  use_tls: toLower(MQTT_USE_TLS) === "true",
  client_key_filename: MQTT_CLIENT_KEY_FILENAME,
  client_cert_filename: MQTT_CLIENT_CERT_FILENAME,
  ca_filename: MQTT_CA_FILENAME,
  topic_list_filename: MQTT_TOPIC_LIST_FILENAME,
};
