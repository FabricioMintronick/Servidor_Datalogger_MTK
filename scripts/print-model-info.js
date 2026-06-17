import mongoose from "mongoose";
import { mongoSettings } from "../config/mongodb.js";
import { GatewayFeatureModel } from "../models/features.js";

const MONGO_URI = `mongodb://${mongoSettings.host}:${mongoSettings.port}/${mongoSettings.database}`;

await mongoose.connect(MONGO_URI, {
  user: mongoSettings.username,
  pass: mongoSettings.password,
});

console.log("Colección usada por GatewayFeatureModel:", GatewayFeatureModel.collection.name);

await mongoose.disconnect();
