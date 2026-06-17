import { Server as SocketIO } from "socket.io";
import ioConfig from "../config/socketio.js";
import logger from "../logger.js";

/**
 * @type {import("socket.io").Server}
 */
export let io = null;

export function initializeSocketIO(server) {
  if (io) {
    logger.warn(
      "[Socket.IO]: Already initialized, skipping re-initialization."
    );
    return;
  }
  io = new SocketIO(server, {
    cors: {
      origin: ioConfig.SOCKET_CORS,
    },
    path: ioConfig.PATH,
  });
  io.attach(server);
  logger.info("[Socket.IO]: Initialized and listening for connections.");
}
