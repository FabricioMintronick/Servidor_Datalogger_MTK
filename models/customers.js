import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    lastname: {
      type: String,
      required: false,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/\S+@\S+\.\S+/, "Email no válido"],
    },
    phone: {
      type: String,
      required: false,
      trim: true,
    },
    address: {
      calle: String,
      ciudad: String,
      estado: String,
      codigoPostal: String,
      pais: String,
    },
    enabled: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export const CustomerModel = mongoose.model("Customer", customerSchema);
