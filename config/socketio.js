import { config as configenv } from "dotenv";
configenv();

const SOCKET_CORS = (
  process.env.IO_CORS_ORIGIN ||
  process.env.CORS_ORIGIN ||
  "http://localhost:4000"
)
  .split(",")
  .map((origin) => origin.trim());

const PATH = process.env.ENV === "production" ? "/socket/" : "";

export default {
  SOCKET_CORS,
  PATH,
};
