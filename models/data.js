import mongoose from "mongoose";
const iotDataSchema = new mongoose.Schema(
  {
    gateway: {
      type: String,
      required: true,
    },
    customer: {
      type: Number,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { strict: false }
);

export const IotDataModel = mongoose.model("IoTData", iotDataSchema);
