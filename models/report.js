import mongoose from "mongoose";

const componentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    topic: { type: String, required: true },
    title: { type: String, required: true },
    params: { type: [String], required: true },
    fetch: {
      type: String,
      enum: ["array", "compact"],
      required: true,
      default: "array",
    },
    sheet: {
      type: String,
      required: false,
      default: "Variables",
    },
    compact_by: { type: String, required: false },
  },
  {
    _id: false,
    strict: false,
  }
);

const gatewayReportSchema = new mongoose.Schema(
  {
    gatewayID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gateway",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    path: {
      type: String,
      required: true,
    },
    icon: {
      provider: {
        type: String,
        required: true,
      },
      name: {
        type: String,
        required: true,
      },
    },
    description: String,
    components: {
      type: [componentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const GatewayReportModel = mongoose.model(
  "GatewayReport",
  gatewayReportSchema
);
