import mongoose from "mongoose";

const componentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, required: true },
    topic: { type: String, required: true },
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

const gatewayFeatureSchema = new mongoose.Schema(
  {
    path: {
      type: String,
      required: true,
    },
    name: {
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
    gatewayID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Gateway",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const GatewayFeatureModel = mongoose.model(
  "GatewayFeature",
  gatewayFeatureSchema
);
