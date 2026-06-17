import express from "express";
import path from "path";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import passport from "passport";
import cors from "cors";
import AuthRouter from "./routes/auth.js";
import DataRouter from "./routes/data.js";
import AccountRouter from "./routes/account.js";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { searchTokenMiddleware } from "./middlewares/token.js";
import { passportAuthMiddleware } from "./middlewares/passport.js";
import FleetRouter from "./routes/fleet.js";
import healthRouter from "./routes/health.js";
import dashboardRoutes from "./routes/dashboard.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();
const corsOrigins = (process.env.CORS_ORIGIN || "http://localhost:4000")
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: corsOrigins,
    exposedHeaders: ["Authorization", "Content-Disposition"],
  })
);
app.use(passport.initialize());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use("/public", [
  searchTokenMiddleware,
  //passportAuthMiddleware,
  express.static(path.join(__dirname, "public")),
]);

app.use("/api/dashboard", dashboardRoutes);
app.use("/dashboard", express.static(path.join(__dirname, "public/dashboard")));

app.use("/auth", AuthRouter);
app.use("/data", passportAuthMiddleware, DataRouter);

app.use("/health", healthRouter);

app.use("/account", passportAuthMiddleware, AccountRouter);
app.use("/fleet", passportAuthMiddleware, FleetRouter);

export default app;
