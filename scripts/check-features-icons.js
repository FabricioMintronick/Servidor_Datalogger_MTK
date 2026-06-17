import mongoose from "mongoose";
import { mongoSettings } from "../config/mongodb.js";
import { GatewayFeatureModel } from "../models/features.js";

const MONGO_URI = `mongodb://${mongoSettings.host}:${mongoSettings.port}/${mongoSettings.database}`;

await mongoose.connect(MONGO_URI, {
  user: mongoSettings.username,
  pass: mongoSettings.password,
});

const docs = await GatewayFeatureModel.find(
  { path: "engine", name: "ECU" },
  { components: 1, gatewayID: 1 }
).lean();

let matchCount = 0;
for (const d of docs) {
  const lamps = d.components?.find(c => c.name === "LAMPS");
  const red = lamps?.graphicData?.find(g => g.from === "RED");
  if (red) {
    matchCount++;
    console.log({
      gatewayID: d.gatewayID,
      fallback: red.fallback,
      src: red.src
    });
  }
}

console.log(`Docs con RED encontrados: ${matchCount}`);

await mongoose.disconnect();
