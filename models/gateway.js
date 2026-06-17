import mongoose from "mongoose";
import bcrypt from "bcrypt";

const iotGatewaySchema = new mongoose.Schema(
  {
    customerID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    tag: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: String,
    image: String,
    enabled: {
      type: Boolean,
      default: true,
    },
    plate: String,
    brand: String,
    unity: String,
  },
  {
    timestamps: true,
  }
);

export const GatewayModel = mongoose.model("Gateway", iotGatewaySchema);
