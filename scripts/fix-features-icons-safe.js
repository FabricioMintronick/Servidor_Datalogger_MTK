import mongoose from "mongoose";
import { mongoSettings } from "../config/mongodb.js";
import { GatewayFeatureModel } from "../models/features.js";

const MONGO_URI = `mongodb://${mongoSettings.host}:${mongoSettings.port}/${mongoSettings.database}`;

const TARGET_FALLBACK = "/public/images/cliente1/icono_parque_1.svg";
const TARGET_SRC = [
  { value: 0, image: "/public/images/cliente1/icono_parque_1.svg" },
  { value: 1, image: "/public/images/cliente1/icono_parque_2.svg" },
  { value: 3, image: "/public/images/cliente1/icono_parque_2.svg" }
];

await mongoose.connect(MONGO_URI, {
  user: mongoSettings.username,
  pass: mongoSettings.password,
});

const docs = await GatewayFeatureModel.find(
  { path: "engine", name: "ECU" }
);

let touched = 0, saved = 0;

for (const doc of docs) {
  const comps = doc.components || [];
  const lamps = comps.find(c => c?.name === "LAMPS");
  if (!lamps) continue;

  const red = (lamps.graphicData || []).find(g => g?.from === "RED");
  if (!red) continue;

  // Actualiza solo si hace falta
  const needsFallback = red.fallback !== TARGET_FALLBACK;
  const needsSrc = JSON.stringify(red.src) !== JSON.stringify(TARGET_SRC);

  if (needsFallback || needsSrc) {
    if (needsFallback) red.fallback = TARGET_FALLBACK;
    if (needsSrc) red.src = TARGET_SRC;

    doc.markModified("components");
    touched++;

    try {
      await doc.save();
      saved++;
      console.log(`[OK] gatewayID=${doc.gatewayID} actualizado`);
    } catch (e) {
      console.error(`[ERR] gatewayID=${doc.gatewayID} fallo al guardar:`, e.message);
    }
  }
}

console.log(`Docs leídos: ${docs.length} | Modificados: ${touched} | Guardados: ${saved}`);

await mongoose.disconnect();
