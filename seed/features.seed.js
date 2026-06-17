import { GatewayFeatureModel } from "../models/features.js";

export const seedFeatures = async function (gatewayID) {
  await GatewayFeatureModel.findOneAndUpdate(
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
        description: "Variables en tiempo real del motor",
        layout: {
          grid: {
            columns: {
              default: 2,
              md: 2,
              xl: 12,
            },
            rows: {
              default: 36,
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
            name: "odometer",
            type: "scorecard",
            title: "Indicadores del Motor",
            description: "Indicadores del motor",
            topic: "ENG_ODOMETER/R",
            layout: {
              grid: {
                columns: {
                  default: {
                    span: 2,
                    offset: 0,
                  },
                  sm: {
                    span: 2,
                    offset: 0,
                  },
                  md: {
                    span: 6,
                    offset: 0,
                  },
                },
                rows: {
                  default: {
                    span: 1,
                  },
                },
              },
            },
            layouts: {
              mobile: {
                grid: {
                  columns: {
                    default: {
                      span: 2,
                      offset: 0,
                    },
                  },
                  rows: {
                    default: {
                      span: 1,
                    },
                  },
                },
              },
            },
            graphicData: [
              {
                from: "HOURS",
                subtitle: {
                  text: "Horómetro",
                },
                suffix: {
                  text: "hrs.",
                },
                decimals: 2,
              },
            ],
          },
          {
            name: "LAMPS",
            type: "ledpanel",
            title: "Indicadores del Motor",
            description: "Indicadores del motor",
            topic: "DM1_ENG/D",
            layout: {
              grid: {
                columns: {
                  default: {
                    span: 2,
                    offset: 0,
                  },
                  sm: {
                    span: 2,
                    offset: 0,
                  },
                  md: {
                    span: 6,
                    offset: 0,
                  },
                },
                rows: {
                  default: {
                    span: 1,
                  },
                },
              },
            },
            layouts: {
              mobile: {
                grid: {
                  columns: {
                    default: {
                      span: 2,
                      offset: 0,
                    },
                  },
                  rows: {
                    default: {
                      span: 1,
                    },
                  },
                },
              },
            },
            graphicData: [
              {
                from: "malfunction",
                width: "45px",
                height: "40px",
                marginRight: "8px",
                backgroundColor: "transparent",
                tooltip: {
                  text: "MIL (Malfunction Indicator Lamp)",
                  fontSize: "16px",
                  fontColor: "#F5F5F5",
                },
                fallback: {
                  light: "/images/cliente1/icono_mil_1.svg",
                  dark: "/images/cliente1/icono_mil_dark.svg",
                },
                src: [
                  {
                    value: 0,
                    image: {
                      light: "/images/cliente1/icono_mil_1.svg",
                      dark: "/images/cliente1/icono_mil_dark.svg",
                    }
                  },
                  {
                    value: 1,
                    image: {
                      light: "/images/cliente1/icono_mil_2.svg",
                      dark: "/images/cliente1/icono_mil_2.svg",
                    }
                  },
                  {
                    value: 3,
                    image: {
                      light: "/images/cliente1/icono_mil_2.svg",
                      dark: "/images/cliente1/icono_mil_2.svg",
                    }
                  },
                ],
              },
              {
                from: "amber",
                width: "45px",
                height: "40px",
                backgroundColor: "transparent",
                marginRight: "8px",
                tooltip: {
                  text: "AWL (Amber Warning Lamp)",
                  fontSize: "16px",
                  fontColor: "#F5F5F5",
                },
                fallback:{
                      light: "/images/cliente1/icon_amber_1.svg",
                      dark: "/images/cliente1/icon_amber_dark.svg",
                },
                src: [
                  {
                    value: 0,
                    image: {
                      light: "/images/cliente1/icon_amber_1.svg",
                      dark: "/images/cliente1/icon_amber_dark.svg",
                    }
                  },
                  {
                    value: 1,
                    image: {
                      light: "/images/cliente1/icon_amber_2.svg",
                      dark: "/images/cliente1/icon_amber_dark.svg",
                    }
                  },
                ],
              },
              {
                from: "red",
                width: "45px",
                height: "40px",
                backgroundColor: "transparent",
                marginRight: "8px",
                tooltip: {
                  text: "RSL (Red Stop Lamp)",
                  color: "#F5F5F5",
                },
                fallback: {
                   light: "/images/cliente1/icono_parque_1.svg",
                  dark: "/images/cliente1/icono_parque_dark.svg",
                },
                src: [
                  {
                    value: 0,
                    image: {
                        light: "/images/cliente1/icono_parque_1.svg",
                        dark: "/images/cliente1/icono_parque_dark.svg",
                    }
                  },
                  {
                    value: 1,
                    image: {
                        light: "/images/cliente1/icono_parque_2.svg",
                        dark: "/images/cliente1/icono_parque_dark.svg",
                    }
                  },
                  {
                    value: 3,
                    image: {
                        light: "/images/cliente1/icono_parque_2.svg",
                        dark: "/images/cliente1/icono_parque_dark.svg",
                    }
                  },
                ],
              },
            ],
          },
          //*************GRAFICOS************
          //GAUGE - RPM
          {
            name: "RPM",
            type: "gauge",
            title: "Velocidad en RPM",
            description: "Gauge para representar los RPM del motor",
            topic: "EEC1/R",
            layout: {
              grid: {
                columns: {
                  default: {
                    span: 4,
                    offset: 0,
                  },
                },
                rows: {
                  default: {
                    span: 8,
                  },
                },
              },
            },
            layouts: {
              mobile: {
                grid: {
                  columns: {
                    default: {
                      span: 2,  // Ocupa toda la fila en móviles
                      offset: 0,
                    },
                  },
                  rows: {
                    default: {
                      span: 12,  // Mayor altura en móviles (4 filas)
                    },
                  },
                },
              },
            },
            graphicData: {
              from: "ENG_SPEED",
              backgroundColor: "transparent",
              guide: {
                items: [
                  {
                    backgroundColor: "#212121",
                  },
                ],
              },
              plot: {
                csize: "5%",
                size: "98%",
                decimals: 2,
              },
              margin: {
                top: "5%",
              },
              scale: {
                sizeFactor: 1,
              },
              aperture: 270,
              center: {
                backgroundColor: "#BDBDBD",
                borderWidth: "0px",
                size: "10px",
              },
              tick: {
                min: 0,
                max: 3000,
                step: 500,
                visible: true,
                lineColor: "#212121",
                lineWidth: "3px",
                size: "15px",
              },
              minorTick: {
                quantity: 4,
                lineColor: "#EFEFEF",
                placement: "inner",
                size: "10px",
                lineWidth: "1px",
              },
              itemLabel: {
                offsetR: -15,
                color: "#F5F5F5",
                placement: "inner",
                fontSize: "13px",
              },
              ring: {
                type: "circle",
                rules: [
                  {
                    backgroundColor: "#BDBDBD",
                    borderWidth: "0px",
                    rule: "%v<2200",
                  },
                  {
                    backgroundColor: "#F44336",
                    borderWidth: "0px",
                    rule: "%v>=2200",
                  },
                ],
                size: "7px",
              },
              serie: {
                text: "%v RPM",
                fontColor: "#F5F5F5",
                fontSize: "18px",
                offsetY: 100,
                placement: "center",
                color: "red",
              },
            },
          },
          //GAUGE - Voltaje de batería
          {
            name: "BAT_POT",
            type: "gauge",
            title: "Voltaje de la batería",
            description:
              "Gauge para representar el voltaje actual de la batería",
            topic: "VEP1/R",
            layout: {
              grid: {
                columns: {
                  default: {
                    span: 4,
                    offset: 0,
                  },
                },
                rows: {
                  default: {
                    span: 8,
                  },
                },
              },
            },
            layouts: {
              mobile: {
                grid: {
                  columns: {
                    default: {
                      span: 2,  // Ocupa toda la fila en móviles
                      offset: 0,
                    },
                  },
                  rows: {
                    default: {
                      span: 12,  // Mayor altura en móviles (4 filas)
                    },
                  },
                },
              },
            },
            graphicData: {
              from: "ELECTRICAL_POTENTIAL",
              backgroundColor: "transparent",
              guide: {
                items: [
                  {
                    backgroundColor: "#212121",
                  },
                ],
              },
              plot: {
                csize: "5%",
                size: "98%",
                decimals: 2,
              },
              scale: {
                sizeFactor: 1,
              },
              aperture: 155,
              center: {
                backgroundColor: "#BDBDBD",
                borderWidth: "0px",
                size: "10px",
              },
              tick: {
                min: 0,
                max: 30,
                step: 3,
                visible: true,
                lineColor: "#212121",
                lineWidth: "3px",
                size: "15px",
              },
              itemLabels: ["6", "", "12", "", "18", "", "24", "", "30"],
              minorTick: {
                quantity: 2,
                lineColor: "#EFEFEF",
                placement: "inner",
                size: "10px",
                lineWidth: "1px",
              },
              itemLabel: {
                offsetR: -15,
                color: "#F5F5F5",
                placement: "inner",
                fontSize: "13px",
              },
              ring: {
                type: "circle",
                rules: [
                  {
                    backgroundColor: "#F44336",
                    borderWidth: "0px",
                    rule: "%v >= 0 && %v <= 6",
                  },
                  {
                    backgroundColor: "#BDBDBD",
                    borderWidth: "0px",
                    rule: "%v >= 9 && %v <= 27",
                  },
                  {
                    backgroundColor: "#F44336",
                    borderWidth: "0px",
                    rule: "%v >= 27 && %v <= 30",
                  },
                ],
                size: "7px",
              },
              serie: {
                text: "%v V",
                fontColor: "#F5F5F5",
                fontSize: "18px",
                offsetY: 60,
                placement: "center",
                color: "red",
              },
            },
          },
          // Nuevo componente contenedor para niveles
          {
            name: "levels_group",  
            type: "group",               
            title: "Niveles",
            layout: {
              grid: {
                columns: {
                  default: {
                    span: 4,            
                    offset: 0,
                  },
                },
                rows: {
                  default: {
                    span: 8,            
                  },
                },
              },
            },
            layouts: {
              mobile: {
                grid: {
                  columns: {
                    default: {
                      span: 2,  // Ocupa 2 columnas (toda la fila)
                      offset: 0,
                    },
                  },
                  rows: {
                    default: {
                      span: 8,  // Más alto en móviles
                    },
                  },
                },
              },
            },
            graphicData: {
              borderRadius: "12px",
              border: "2px solid #333",
              backgroundColor: "rgba(255, 255, 255, 0.05)",
              padding: "12px",
              display: "grid",
              gridColumns: {
                default: "1fr 1fr",
                mobile: "repeat(2, minmax(120px, 1fr))"
              },
              gridRows: {
                default: "1fr 1fr",
                mobile: "repeat(2, 1fr)" // 3 filas para móvil
              },
              justifyContent: "space-around",
              alignItems: "center",
              padding: "12px",
              gap: "15px",
              border: "0px",
            },
            components: [               // Los 4 tanques como hijos
              {
                name: "LVL_COMBS",
                type: "tank",
                title: "Nivel de Combustible",
                description: "Gauge para representar el nivel de combustible",
                topic: "DD/R",
                layouts: {
                  mobile: {
                    grid: {
                      columns: {
                        default: {
                          span: 1,
                          offset: 0,
                        },
                      },
                      rows: {
                        default: {
                          span: 1,
                        },
                      },
                    },
                  },
                },
                graphicData: {
                  minValue: 0,                
                  maxValue: 100,                
                  showScale: true,              
                  shape: "custom",  
                  icon: {
                    viewBox: "0 0 200 200",
                    path: "M 154 38 L 140 28 L 126 23 L 126 32 L 147 48 L 156 71 L 163 140 L 157 148 L 147 150 L 138 143 L 136 137 L 135 91 L 129 83 L 115 77 L 113 28 L 106 23 L 44 23 L 36 29 L 34 165 L 28 166 L 28 176 L 122 176 L 122 166 L 115 165 L 116 89 L 121 90 L 126 96 L 126 139 L 131 151 L 146 160 L 158 159 L 168 152 L 173 142 L 166 71 L 174 65 Z M 45 89 L 104 89 L 105 90 L 105 165 L 104 166 L 45 166 L 44 165 L 44 90 Z M 44 34 L 45 33 L 104 33 L 105 34 L 105 78 L 104 79 L 45 79 L 44 78 Z",
                    stroke: "#9e9e9e",
                    strokeWidth: 1,
                    strokeLinecap: "round",
                    strokeLinejoin: "round"
                  },
                  plots: [
                    {
                      from: "FUEL_LEVEL", 
                      suffix: "",               
                      precision: 0,               
                      backgroundColor: "#2E7D32", 
                      text: "$%vk",
                    },
                  ],
                  tick: {
                    step: 10,                 
                  },
                  serie: {
                    text: "%v °C",
                  }
                }
              },
              {
                name: "LVL_ACH",
                type: "tank",       
                title: "Nivel de Aceite Hidraulico",
                topic: "VF/R",
                layouts: {
                  mobile: {
                    grid: {
                      columns: {
                        default: {
                          span: 1,
                          offset: 0,
                        },
                      },
                      rows: {
                        default: {
                          span: 1,
                        },
                      },
                    },
                  },
                },
                graphicData: {
                  minValue: 0,                
                  maxValue: 100,                
                  showScale: true,              
                  shape: "custom",  
                  icon: {
                    viewBox: "0 0 200 200",
                    path: "M72 144c-13.28 0-24-10.72-24-24c0-16 24-42.96 24-42.96S96 104 96 120c0 13.28-10.72 24-24 24m40-112v128H32V32H16v128c0 8.88 7.12 16 16 16h80c8.88 0 16-7.12 16-16V32zm-32 16V16H64v32H40v16h64V48z",
                    stroke: "#9e9e9e",
                    strokeWidth: 1,
                    strokeLinecap: "round",
                    strokeLinejoin: "round"
                  },
                  plots: [
                    {
                      from: "VF_HYD_OIL_LEVEL", 
                      suffix: "",               
                      precision: 0,               
                      backgroundColor: "#2E7D32", 
                      text: "$%vk",
                    },
                  ],              
                  tick: {
                    step: 10,                 
                  },
                  serie: {
                    text: "%v °C",
                  }
                }
              },
              {
                name: "COOLANT_LEVEL",
                type: "tank",
                title: "Nivel Refrigerante",
                description: "Nivel de refrigerante del motor",
                topic: "ENG_FLUID/R",
                layouts: {
                  mobile: {
                    grid: {
                      columns: {
                        default: {
                          span: 1,
                          offset: 0,
                        },
                      },
                      rows: {
                        default: {
                          span: 1,
                        },
                      },
                    },
                  },
                },
                graphicData: {
                  minValue: 0,                
                  maxValue: 100,                
                  showScale: true,              
                  shape: "custom",  
                  icon: {
                    viewBox: "0 0 200 200",                          
                    path: "M60 15 H140 V65 A70 70 0 1 1 60 65 V15 Z M80 111 c-0.8 2.3 -2.2 3.8 -4.6 4.8 c-2.2 0.9 -3.4 2.1 -3.4 3.4 c0 2.8 2.9 2.6 7.4 -0.5 l3.6 -2.4 3.6 2.4 c4.9 3.3 10.9 3.3 15.8 0 l3.6 -2.4 3.8 2.5 c3.1 2.1 4.5 2.5 9 2.2 c3.5 -0.3 5.9 -1.2 7.5 -2.3 c2.9 -2.7 3.5 -2.7 6.2 -0.2 c1.1 1.1 3.5 2.2 5.3 2.3 c3 0.6 3.2 0.4 3.2 -2 c0 -1.9 -0.5 -2.6 -1.9 -2.6 c-1.9 0 -7.1 -5.2 -7.1 -7.1 c0 -0.5 -1.1 -0.9 -2.5 -0.9 c-1.8 0 -2.5 0.5 -2.5 1.9 c0 2.2 -5.3 7.1 -7.7 7.1 c-3.2 0 -8.2 -3.2 -9.3 -6.1 c-1.7 -4 -5 -3.9 -7 0.4 c-3.2 6.9 -12.7 6.9 -16 0 c-2.2 -4.6 -5.4 -4.9 -7 -0.5z",
                    stroke: "#9e9e9e",
                    strokeWidth: 1,
                    strokeLinecap: "round",
                    strokeLinejoin: "round"
                  },
                  plots: [
                    {
                      from: "COOLANT_LEVEL", 
                      suffix: "",               
                      precision: 0,               
                      backgroundColor: "#2E7D32", 
                      text: "$%vk",
                    },
                  ],
                  tick: {
                    step: 10,                 
                  },
                  serie: {
                    text: "%v °C",
                  }
                }
              },
              {
                name: "OIL_LEVEL",
                type: "tank",
                title: "Nivel de Aceite",
                description: "Nivel de Aceite del motor",
                topic: "ENG_FLUID/R",
                layouts: {
                  mobile: {
                    grid: {
                      columns: {
                        default: {
                          span: 1,
                          offset: 0,
                        },
                      },
                      rows: {
                        default: {
                          span: 1,
                        },
                      },
                    },
                  },
                },
                graphicData: {
                  minValue: 0,                
                  maxValue: 100,                
                  showScale: true,                              
                  shape: "custom",  
                  icon: {
                    viewBox: "0 0 200 200",
                    path: "M37 32 l0 25 -7 7 c-14 14 -21 30 -22 50 -3 46 35 84 81 81 47 -3 80 -46 71 -92 -3 -15 -11 -31 -23 -42 l-6 -5 0 -25 0 -25 -47 0 -47 0 0 25z m82 11 c0 16 1 23 2 23 1 0 5 4 9 8 12 12 19 28 19 46 0 41 -40 72 -79 62 -12 -3 -21 -8 -30 -18 -13 -13 -19 -27 -19 -46 0 -18 6 -32 20 -46 l9 -9 0 -22 0 -22 35 0 35 0 0 23z M68 86 c-12 20 -16 29 -17 34 -4 23 13 42 35 40 9 -1 16 -4 22 -11 8 -9 11 -21 8 -32 -2 -5 -29 -54 -32 -58 -1 -1 -8 11 -16 27z m30 8 c12 20 13 23 14 30 1 10 -2 17 -9 23 -10 9 -22 10 -33 3 -3 -2 -7 -6 -9 -9 -3 -5 -4 -7 -4 -15 0 -9 0 -10 7 -23 15 -26 19 -32 21 -28 1 2 7 11 13 20z",
                    stroke: "#9e9e9e",
                    strokeWidth: 1,
                    strokeLinecap: "round",
                    strokeLinejoin: "round"
                  },
                  plots: [
                    {
                      from: "OIL_LEVEL", 
                      suffix: "",               
                      precision: 0,               
                      backgroundColor: "#2E7D32", 
                      text: "$%vk",
                    },
                  ],
                  tick: {
                    step: 10,                 
                  },
                  serie: {
                    text: "%v °C",
                  }
                }
              }
            ],
          },
          //grupo de termometro
          {
            name: "fluid_levels_group",  
            type: "group",               
            title: "Temperatura",
            layout: {
              grid: {
                columns: {
                  default: {
                    span: 12,            
                    offset: 0,
                  },
                },
                rows: {
                  default: {
                    span: 1,            
                  },
                },
              },
            },
            layouts: {
              mobile: {
                grid: {
                  columns: {
                    default: {
                      span: 2,  // Ocupa toda la fila
                      offset: 0,
                    },
                  },
                  rows: {
                    default: {
                      span: 3,  // Más alto para acomodar 5 termómetros en 2 columnas
                    },
                  },
                },
              },
            },
            graphicData: {
              // Cambiar a objeto con breakpoints
              gridColumns: {
                default: "repeat(5, minmax(150px, 1fr))",
                mobile: "repeat(2, minmax(120px, 1fr))"
              },
              gridRows: {
                default: "1fr",
                mobile: "repeat(3, 1fr)" // 3 filas para móvil
              },
              justifyContent: "space-around",
              alignItems: "center",
              padding: "12px",
              gap: "15px",
              border: "0px",
            },
            components: [               // Los 5 termómetros como hijos
              {
                name: "TEMP_COOLANT",
                type: "thermometer",                   
                title: "Temp. Refrigerante",
                topic: "ENG_TEMPERATURE/R",
                layouts: {
                  mobile: {
                    grid: {
                      columns: {
                        default: {
                          span: 1,
                          offset: 0,
                        },
                      },
                      rows: {
                        default: {
                          span: 1,
                        },
                      },
                    },
                  },
                },
                graphicData: {
                  backgroundColor: "transparent",
                  minValue: 0,                   
                  maxValue: 120,                  
                  labelX: "",                    
                  borderRadius: 8,
                  showScale: true,
                  temperatureType: "COOLANT",
                  plots: [
                    {
                      from: "COOLANT",      
                      label: "°",               
                      suffix: "°",
                      precision: 1,
                    },
                  ],
                  tick:{
                    step: 10,
                    subStep: 5,
                  },
                },
              },
              {
                name: "TEMP_FUEL",
                type: "thermometer",
                title: "Temperatura del Combustible",
                description:
                  "Gauge para representar la temperatura del refrigerante",
                topic: "ENG_TEMPERATURE/R",
                layouts: {
                  mobile: {
                    grid: {
                      columns: {
                        default: {
                          span: 1,
                          offset: 0,
                        },
                      },
                      rows: {
                        default: {
                          span: 1,
                        },
                      },
                    },
                  },
                },
                graphicData: {
                  backgroundColor: "transparent",
                  minValue: 0,                    
                  maxValue: 100,                  
                  labelX: "",                     
                  showScale: true,
                  temperatureType: "FUEL",
                  plots: [
                    {
                      from: "FUEL",       
                      label: "°",                
                      suffix: "°",
                      precision: 1,
                    },
                  ],
                  tick:{
                    step: 20,
                    subStep: 5,
                  },
                },
              },
              {
                name: "TEMP_OIL",
                type: "thermometer",
                title: "Temperatura del Aceite",
                description:
                  "Gauge para representar la temperatura del refrigerante",
                topic: "ENG_TEMPERATURE/R",
                layouts: {
                  mobile: {
                    grid: {
                      columns: {
                        default: {
                          span: 1,
                          offset: 0,
                        },
                      },
                      rows: {
                        default: {
                          span: 1,
                        },
                      },
                    },
                  },
                },
                graphicData: {
                  backgroundColor: "transparent",
                  minValue: 0,                  
                  maxValue: 150,                  
                  labelX: "",                     
                  borderRadius: 8,
                  showScale: true,
                  temperatureType: "OIL",
                  plots: [
                    {
                      from: "OIL",       
                      label: "°",              
                      backgroundColor: "#4CAF50", 
                      suffix: "°",
                      precision: 1,
                    },
                  ],
                  tick:{
                    step: 15,
                    subStep: 5,
                  },
                },
              },
              {
                name: "TEMP_HYD",
                type: "thermometer",
                title: "Temperatura de Aceite Hidráulico",
                description:
                  "Gauge para representar la temperatura del aceite hidráulico",
                topic: "HYDRAULIC_TRANSMI_FUEL/R",
                layouts: {
                  mobile: {
                    grid: {
                      columns: {
                        default: {
                          span: 1,
                          offset: 0,
                        },
                      },
                      rows: {
                        default: {
                          span: 1,
                        },
                      },
                    },
                  },
                },
                graphicData: {
                  backgroundColor: "transparent",
                  minValue: 0,                    
                  maxValue: 100,                 
                  labelX: "",                     
                  borderRadius: 8,
                  showScale: true,
                  temperatureType: "HYD_TANK_LEVEL",
                  plots: [
                    {
                      from: "FUEL_TANK_LEVEL",      
                      label: "°",              
                      suffix: "°",
                      precision: 1,
                    },
                  ],
                  tick:{
                    step: 10,
                    subStep: 5,
                  },
                },
              },
              {
                name: "TEMP_TRANS",
                type: "thermometer",
                title: "Temperatura de Transmision",
                description:
                  "Gauge para representar la temperatura de transmision",
                topic: "HYDRAULIC_TRANSMI_FUEL/R",            
                layouts: {
                  mobile: {
                    grid: {
                      columns: {
                        default: {
                          span: 1,
                          offset: 0,
                        },
                      },
                      rows: {
                        default: {
                          span: 1,
                        },
                      },
                    },
                  },
                },
                graphicData: {
                  backgroundColor: "transparent",
                  minValue: 0,                  
                  maxValue: 150,                  
                  labelX: "",                     
                  borderRadius: 8,
                  showScale: true,
                  temperatureType: "TRANS_OIL_TEMP",
                  plots: [
                    {
                      from: "HYD_TANK_LEVEL",      
                      label: "°",              
                      suffix: "°",
                      precision: 1,
                    },
                  ],
                  tick:{
                    step: 15,
                    subStep: 5,
                  },
                },
              },
            ],
          },
        ],
      },
    },
    {
      upsert: true,
      new: true,
    }
  );
  
  // El resto del código para el tracking permanece igual
  await GatewayFeatureModel.findOneAndUpdate(
    {
      gatewayID,
      path: "tracking",
      name: "Tracking",
    },
    {
      $setOnInsert: {
        gatewayID,
        path: "tracking",
        name: "Tracking",
        icon: {
          provider: "fontawesome",
          name: "location-dot",
        },
        description: "Tracking data for the last 30 days",
        layout: {
          grid: {
            columns: {
              default: 1,
            },
          },
        },
        components: [
          {
            name: "Map",
            type: "map",
            title: "Tracking Map",
            description: "Map showing the tracking data",
            topic: "LOCATION/R",
            layout: {
              grid: {
                columns: {
                  default: {
                    span: 1,
                    offset: 0,
                  },
                },
              },
            },
            graphicData: [
              {
                marker: {
                  html: '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="64px" height="40px" viewBox="-4 0 36 36" version="1.1" fill="#000000">\r\n\r\n<g id="SVGRepo_bgCarrier" stroke-width="0"/>\r\n\r\n<g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/>\r\n\r\n<g id="SVGRepo_iconCarrier"> <!-- Uploaded to: SVG Repo, www.svgrepo.com, Transformed by: SVG Repo Mixer Tools --> <title>map-marker</title> <desc>Created with Sketch.</desc> <defs> </defs> <g id="Vivid.JS" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd"> <g id="Vivid-Icons" transform="translate(-125.000000, -643.000000)"> <g id="Icons" transform="translate(37.000000, 169.000000)"> <g id="map-marker" transform="translate(78.000000, 468.000000)"> <g transform="translate(10.000000, 6.000000)"> <path d="M14,0 C21.732,0 28,5.641 28,12.6 C28,23.963 14,36 14,36 C14,36 0,24.064 0,12.6 C0,5.641 6.268,0 14,0 Z" id="Shape" fill="#e59e10"> </path> <circle id="Oval" fill="#BDBDBD" fill-rule="nonzero" cx="14" cy="14" r="7"> </circle> </g> </g> </g> </g> </g> </g>\r\n\r\n</svg>',
                  iconSize: [64, 40],
                  iconAnchor: [32, 40],
                  popupAnchor: [0, -40],
                },
              },
            ],
          },
        ],
      },
    },
    { upsert: true, new: true }
  );
};