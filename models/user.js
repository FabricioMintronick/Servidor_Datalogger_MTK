import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { CustomerModel } from "./customers.js";
import { type } from "os";
const SALT_ROUNDS = 10;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    lastname: {
      type: String,
    },
    username: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Formato de correo no válido"],
    },
    phone:{
      type: String,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      default: "admin",
    },
    password: {
      type: String,
      required: true,
    },
    customerID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: CustomerModel.modelName,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    const hash = await bcrypt.hash(this.password, SALT_ROUNDS);
    this.password = hash;
    next();
  } catch (err) {
    next(err);
  }
});

userSchema.methods.checkPassword = async function (textoPlano) {
  return await bcrypt.compare(textoPlano, this.password);
};

export const UserModel = mongoose.model("User", userSchema);
