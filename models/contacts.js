import mongoose from "mongoose";
const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: false,
      set: function (value) {
        if (!value) return value;
        let clean = value.replace(/\s+/g, "").replace(/^\+/, "");
        if (!/^\d{8,15}$/.test(clean)) {
          throw new Error(
            "El número telefónico debe tener entre 8 y 15 dígitos numéricos"
          );
        }

        return clean;
      },
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Formato de correo no válido"],
    },
    customerID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

contactSchema.pre("validate", function (next) {
  if (!this.phone && !this.email) {
    this.invalidate(
      "phone",
      "Debe proporcionar al menos un número de teléfono o un correo electrónico"
    );
    this.invalidate(
      "email",
      "Debe proporcionar al menos un número de teléfono o un correo electrónico"
    );
  }
  next();
});

export const ContactModel = mongoose.model("Contact", contactSchema);
