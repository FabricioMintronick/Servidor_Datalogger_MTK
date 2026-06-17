import mongoose from "mongoose";
const dmDataSchema = new mongoose.Schema(
  {
    gateway: {
      type: String,
      required: true,
    },
    customer: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      required: false,
    },
    hash: {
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

export const DmDataModel = mongoose.model("DMData", dmDataSchema);
