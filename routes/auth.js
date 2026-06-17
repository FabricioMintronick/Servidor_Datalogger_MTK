import { Router } from "express";
import jwt from "jsonwebtoken";
import { isNil, isEmpty } from "lodash-es";
import passport from "passport";
import BearerStrategy from "passport-http-bearer";
import { config as configenv } from "dotenv";
import { findUserById, findUserByUsername } from "../services/user.js";
import { UserModel } from "../models/user.js";
import { CustomerModel } from "../models/customers.js";

import logger from "../logger.js";


import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// carga SIEMPRE el .env del root del proyecto
configenv({ path: path.join(__dirname, "..", ".env") });

const { JWT_AUTH_KEY, JWT_EXPIRES_IN="7d" } = process.env;

if (isNil(JWT_AUTH_KEY) || isEmpty(JWT_AUTH_KEY)) {
  process.stdout.write("AUTH KEY has not been specified.\n");
  process.exit(1);
}
const AuthRouter = Router();

passport.use(
  new BearerStrategy.Strategy(function (token, done) {
    try {
      const parsed = jwt.verify(token, JWT_AUTH_KEY);
      if (!isNil(parsed._id)) {
        findUserById({ id: parsed._id })
          .then((user) => {
            if (!isEmpty(user))
              return done(null, user, {
                scope: "all",
              });
            else done(new Error("404"), null);
          })
          .catch((error) => {
            done(new Error(error.message), null);
          });
      } else {
        done(new Error("404"), null);
      }
    } catch (e) {
      done(new Error(e.message), null);
    }
  })
);

passport.serializeUser(function (user, done) {
  done(null, user._id);
});

passport.deserializeUser(function (id, done) {
  findUserById({ id })
    .then((it) => {
      if (!isEmpty(it)) {
        const userCopy = { ...it.toObject() };
        delete userCopy.password;
        done(null, userCopy);
      } else {
        done(new Error("404", null));
      }
    })
    .catch((error) => {
      logger.error("[PASSPORT] Error deserializando usuario: " + error.message);
      done(new Error("Error al deserializar usuario."), null);
    });
});

function signUserToken(user) {
  return jwt.sign(
    { _id: user._id?.toString?.(), role: user.role }, // payload mínimo
    JWT_AUTH_KEY,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

// Helper: customer por defecto (ajústalo a tu lógica real)
async function getDefaultCustomerId() {
  let c = await CustomerModel.findOne();
  if (!c) c = await CustomerModel.create({ name: "Public" });
  return c._id;
}

AuthRouter.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (
    !isNil(username) &&
    !isEmpty(username) &&
    !isNil(password) &&
    !isEmpty(password)
  ) {
    try {
      const user = await findUserByUsername({ username });
      const passwordMatches = await user.checkPassword(password);
      if (!isNil(user) && passwordMatches) {
        const userCopy = { ...user.toObject() };
        delete userCopy.password;
        return res.status(200).json({
          ok: true,
          message: "Iniciaste sesión correctamente.",
          data: {
            token: jwt.sign(userCopy, JWT_AUTH_KEY),
          },
        });
      }
    } catch (error) {
      logger.error("[Login] Error al obtener usuario: " + error.message);
      return res.status(500).json({
        ok: false,
        message: "Ocurrió un error interno.",
      });
    }
  }
  return res.status(401).json({
    ok: false,
    message: "Usuario o contraseña incorrectos.",
  });
});

AuthRouter.post("/register", async (req, res) => {
  try {
    const { name, lastname, username, email, password, role, customerID, phone } = req.body || {};

    // 1) Validaciones mínimas
    if (!name || !username || !email || !password) {
      return res.status(400).json({ ok: false, message: "Faltan campos obligatorios.", data: null });
    }

    // 2) Duplicados
    const [duUser, duEmail] = await Promise.all([
      UserModel.findOne({ username }),
      UserModel.findOne({ email }),
    ]);
    if (duUser) return res.status(409).json({ ok: false, message: "El usuario ya existe.", data: null });
    if (duEmail) return res.status(409).json({ ok: false, message: "El correo ya existe.", data: null });

    // 3) customerID: si tu schema lo requiere y no llega, usa uno EXISTENTE.
    let cid = customerID;
    if (!cid) {
      const existingCustomer = await CustomerModel.findOne({}, { _id: 1 }).lean();
      if (!existingCustomer) {
        // ⚠️ No inventes/crees un customer aquí si tu schema de Customer tiene más campos requeridos.
        return res.status(400).json({
          ok: false,
          message: "No hay cliente asignado. Envía 'customerID' o crea un cliente primero.",
          data: null,
        });
      }
      cid = existingCustomer._id;
    }

    // 4) Crear usuario (pre('save') hashea la contraseña)
    const user = new UserModel({
      name,
      lastname,
      username,
      email,
      password,
      role: role || "admin",
      customerID: cid,
      phone, // asegúrate que en tu schema sea String o manda un string aquí
    });

    await user.save();

    // 5) Token
    const token = signUserToken(user);

    return res.status(201).json({
      ok: true,
      message: "Usuario creado",
      data: { token },
    });
  } catch (err) {
    // Logs útiles para depurar rápidamente
    console.error("[REGISTER ERR]", {
      message: err?.message,
      name: err?.name,
      code: err?.code,
      keyValue: err?.keyValue,
      errors: err?.errors && Object.fromEntries(
        Object.entries(err.errors).map(([k, v]) => [k, v?.message])
      ),
    });

    // Duplicado
    if (err?.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || "campo único";
      return res.status(409).json({ ok: false, message: `Duplicado en ${field}.`, data: null });
    }

    // Validación Mongoose
    if (err?.name === "ValidationError") {
      const first = Object.values(err.errors || {})[0]?.message || "Datos inválidos";
      return res.status(400).json({ ok: false, message: first, data: null });
    }

    return res.status(500).json({ ok: false, message: "Error interno.", data: null });
  }
});

export default AuthRouter;
