import { isNil } from "lodash-es";
import { config as configenv } from "dotenv";
configenv();
const {
  MONGODB_HOST,
  MONGODB_PORT,
  MONGODB_USERNAME,
  MONGODB_PASSWORD,
  MONGODB_DATABASE,
} = process.env;

if (
  isNil(MONGODB_HOST) ||
  isNil(MONGODB_PORT) ||
  isNil(MONGODB_USERNAME) ||
  isNil(MONGODB_PASSWORD) ||
  isNil(MONGODB_DATABASE)
) {
  throw new Error(
    "Las variables MONGODB_HOST, MONGODB_PORT, MONGODB_USERNAME, MONGODB_PASSWORD son requeridas para conectarse a la base de datos."
  );
}

export const mongoSettings = {
  host: MONGODB_HOST,
  port: MONGODB_PORT,
  username: MONGODB_USERNAME,
  password: MONGODB_PASSWORD,
  database: MONGODB_DATABASE,
};
