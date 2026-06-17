import mongoose from "mongoose";

const componentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, required: true },
    topic: { type: String, required: true },
    params: { type: [String], required: true },
    title: { type: String, required: true },
    fetch: {
      type: String,
      enum: ["array", "object", "compact"],
      required: true,
      default: "object",
    },
    compact_by: { type: String, required: false },
    layout: {
      grid: {
        columns: {
          type: mongoose.Schema.Types.Mixed,
          required: false,
        },
        rows: {
          type: mongoose.Schema.Types.Mixed,
          required: false,
        },
      },
    },
  },
  {
    _id: false,
    strict: false,
  }
);

const gatewayHistoricalSchema = new mongoose.Schema(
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
    layout: {
      grid: {
        columns: {
          type: mongoose.Schema.Types.Mixed,
        },
        rows: {
          type: mongoose.Schema.Types.Mixed,
        },
        gap: {
          type: mongoose.Schema.Types.Mixed,
        },
        padding: {
          type: mongoose.Schema.Types.Mixed,
        },
      },
    },
    components: {
      type: [componentSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const GatewayHistoricalModel = mongoose.model(
  "GatewayHistorical",
  gatewayHistoricalSchema
);
