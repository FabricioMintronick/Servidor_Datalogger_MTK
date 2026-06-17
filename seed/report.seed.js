import { GatewayReportModel } from "../models/report.js";

export const seedGatewayReport = async function (gatewayID) {
  await GatewayReportModel.findOneAndUpdate(
    {
      gatewayID,
      path: "engine",
      name: "ECU",
    },
    {
      $setOnInsert: {
        gatewayID,
        path: "engine",
        name: "ECU",
        icon: {
          provider: "material",
          name: "memory",
        },
        description: "Reportes de variables del motor",
        components: [
          {
            name: "RPM",
            title: "Velocidad en RPM",
            description: "Representa los RPM del motor",
            topic: "ENGINE",
            params: ["SPEED"],
            fetch: "array",
            sheet: "Variables",
          },
          {
            name: "ENGINE_SPEED",
            title: "Estado del motor",
            description: "Representa el estado del motor.",
            topic: "ENGINE",
            params: ["STATE"],
            fetch: "array",
            compact_by: "STATE",
            sheet: "Estado del Motor",
          },
          {
            name: "BAT_POT",
            title: "Voltaje de la batería",
            description: "Representa el voltaje de la batería",
            topic: "BATTERY",
            fetch: "array",
            params: ["POTENTIAL"],
            sheet: "Variables",
          },
          {
            name: "TEMP",
            title: "Temperatura del Combustible",
            description: "Representa la temperatura del refrigerante",
            topic: "ENG_TEMPERATURE",
            params: ["FUEL", "OIL"],
            fetch: "array",
            sheet: "Temperaturas",
          },
        ],
      },
    },
    {
      upsert: true,
      new: true,
    }
  );
};
