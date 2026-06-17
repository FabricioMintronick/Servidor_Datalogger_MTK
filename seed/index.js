import mongoose from "mongoose";
import { initializeMongoose } from "../services/mongoose.js";
import { seedCustomer } from "./customer.seed.js";
import { seedGateway } from "./gateway.seed.js";
import { seedCustomerUser } from "./user.seed.js";
import { seedFeatures } from "./features.seed.js";
import { seedGatewayHistorical } from "./historical.seed.js";
import { seedGatewayReport } from "./report.seed.js";

async function seedDatabase() {
  await initializeMongoose();
  const customer = await seedCustomer();
  const user = await seedCustomerUser(customer._id);
  const gateway = await seedGateway(customer._id);
  await seedFeatures(gateway._id);
  await seedGatewayHistorical(gateway._id);
  await seedGatewayReport(gateway._id);
  await mongoose.disconnect();
}
seedDatabase();
