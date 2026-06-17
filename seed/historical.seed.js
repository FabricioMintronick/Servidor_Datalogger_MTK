import { GatewayHistoricalModel } from "../models/historical.js";

export const seedGatewayHistorical = async function (gatewayID) {
  await GatewayHistoricalModel.findOneAndUpdate(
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
        description: "Gráficos lineales del motor",
        layout: {
          grid: {
            columns: {
              default: 1,
              md: 2,
              xl: 3,
            },
            rows: {
              default: "180px",
            },
            gap: {
              default: 2,
              md: 3,
            },
            padding: {
              default: "6px",
              md: "8px",
              xl: "12px",
            },
          },
        },
        components: [
          {
            name: "RPM",
            type: "linear",
            title: "Velocidad en RPM",
            description: "Representa los RPM del motor",
            topic: "ENGINE",
            params: ["SPEED"],
            fetch: "array",
            layout: {
              grid: {
                columns: {
                  default: {
                    span: 1,
                    offset: 0,
                  },
                },
                rows: {
                  default: {
                    span: 2,
                  },
                },
              },
            },
            graphicData: {
              showRoller: false,
              showRangeSelector: true,
              rangeSelectorPlotFillColor: "#C0CA33",
              colorValue: 1,
              fillAlpha: 1,
              rollPeriod: 7,
              drawPoints: false,
              labels: ["Fecha", "Velocidad (RPM)"],
              colors: ["#C0CA33"],
              legend: "always",
              connectSeparatedPoints: false,
              resizable: true,
            },
          },
          /*
          {
            name: "ENGINE_SPEED",
            type: "timeline",
            title: "Estado del motor",
            description: "Representa el estado del motor.",
            topic: "ENGINE",
            params: ["STATE"],
            fetch: "compact",
            compact_by: "STATE",
            layout: {
              grid: {
                columns: {
                  default: {
                    span: 1,
                    offset: 0,
                  },
                },
                rows: {
                  default: {
                    span: 2,
                  },
                },
              },
            },
            graphicData: {},
          },*/
          {
            name: "BAT_POT",
            type: "linear",
            title: "Voltaje de la batería",
            description: "Representa el voltaje de la batería",
            topic: "BATTERY",
            fetch: "array",
            params: ["POTENTIAL"],
            layout: {
              grid: {
                columns: {
                  default: {
                    span: 1,
                    offset: 0,
                  },
                },
                rows: {
                  default: {
                    span: 2,
                  },
                },
              },
            },
            graphicData: {
              showRoller: false,
              showRangeSelector: true,
              rangeSelectorPlotFillColor: "#FF5722",
              colorValue: 1,
              fillAlpha: 1,
              rollPeriod: 7,
              drawPoints: false,
              labels: ["Fecha", "Voltaje (V)"],
              colors: ["#FF5722"],
              legend: "always",
              connectSeparatedPoints: false,
              resizable: true,
            },
          },
          //TEMPERATURAS
          {
            name: "TEMP_FUEL",
            type: "linear",
            title: "Temperatura de Combustible - Aceite - Refrigerante",
            description: "Representa la temperatura del refrigerante",
            topic: "ENG_TEMPERATURE",
            params: ["FUEL", "OIL", "COOLANT"],
            fetch: "array",
            layout: {
              grid: {
                columns: {
                  default: {
                    span: 1,
                    offset: 0,
                  },
                },
                rows: {
                  default: {
                    span: 2,
                  },
                },
              },
            },
            graphicData: {
              showRoller: false,
              showRangeSelector: true,
              rangeSelectorPlotFillColor: "#9E9E9E",
              colorValue: 1,
              fillAlpha: 1,
              rollPeriod: 7,
              drawPoints: false,
              labels: ["Fecha", "Combustible (°C)", "Aceite (°C)", "Refrigerante (°C)"],
              colors: ["#3F51B5", "#FFB300", "#00ff6a6c", "#7700ff7a"],
              legend: "always",
              connectSeparatedPoints: false,
              resizable: true,
            },
          },
/*
          {
            name: "TEMP_HYDRA",
            type: "linear",
            title: "Temperatura de Aceite Hidráulico - Transmisión",
            description: "Representa la temperatura del refrigerante",
            topic: "HYDRAULIC_TRANSMI_FUEL",
            params: [ "HYD_TANK_LEVEL", "TRANS_OIL_TEMP"],
            fetch: "array",
            layout: {
              grid: {
                columns: {
                  default: {
                    span: 1,
                    offset: 0,
                  },
                },
                rows: {
                  default: {
                    span: 2,
                  },
                },
              },
            },
            graphicData: {
              showRoller: false,
              showRangeSelector: true,
              rangeSelectorPlotFillColor: "#9E9E9E",
              colorValue: 1,
              fillAlpha: 1,
              rollPeriod: 7,
              drawPoints: false,
              labels: ["Fecha", "Aceite Hidráulico (°C)", "Aceite Transmisión (°C)"],
              colors: ["#3F51B5", "#FFB300", "#00ff6a6c"],
              legend: "always",
              connectSeparatedPoints: false,
              resizable: true,
            },
          },
          //NIVELES
          {
            name: "LVL_FUEL",
            type: "linear",
            title: "Niveles de Refrigerante - Aceite",
            description: "Representa la temperatura del refrigerante",
            topic: "ENG_FLUID",
            params: ["COOLANT_LEVEL", "OIL_LEVEL"],
            fetch: "array",
            layout: {
              grid: {
                columns: {
                  default: {
                    span: 1,
                    offset: 0,
                  },
                },
                rows: {
                  default: {
                    span: 2,
                  },
                },
              },
            },
            graphicData: {
              showRoller: false,
              showRangeSelector: true,
              rangeSelectorPlotFillColor: "#9E9E9E",
              colorValue: 1,
              fillAlpha: 1,
              rollPeriod: 7,
              drawPoints: false,
              labels: ["Fecha", "Refrigerante", "Aceite"],
              colors: ["#3F51B5", "#FFB300", "#00ff6a6c" ],
              legend: "always",
              connectSeparatedPoints: false,
              resizable: true,
            },
          },
          {
            name: "LVL_FUEL",
            type: "linear",
            title: "Niveles de Combustible - Aceite Hidráulico",
            description: "Representa la temperatura del refrigerante",
            topic: "HYDRAULIC_TRANSMI_FUEL",
            params: ["HYD_OIL_TEMP", "TRANS_OIL_TEMP"],
            fetch: "array",
            layout: {
              grid: {
                columns: {
                  default: {
                    span: 1,
                    offset: 0,
                  },
                },
                rows: {
                  default: {
                    span: 2,
                  },
                },
              },
            },
            graphicData: {
              showRoller: false,
              showRangeSelector: true,
              rangeSelectorPlotFillColor: "#9E9E9E",
              colorValue: 1,
              fillAlpha: 1,
              rollPeriod: 7,
              drawPoints: false,
              labels: ["Fecha", "Combustible", "Aceite Hidráulico"],
              colors: ["#3F51B5", "#FFB300", "#00ff6a6c" ],
              legend: "always",
              connectSeparatedPoints: false,
              resizable: true,
            },
          },*/
        ],
      },
    },
    {
      upsert: true,
      new: true,
    }
  );
};
