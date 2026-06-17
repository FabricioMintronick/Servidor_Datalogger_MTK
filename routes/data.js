import fs from "fs";
import path from "path";
import { Router } from "express";
import { IotDataModel } from "../models/data.js";
import { DateTime } from "luxon";
import { isNil, map, toArray } from "lodash-es";
import Excel from "exceljs";
import { validationMiddleware } from "../middlewares/validation.js";
import Joi from "joi";
import {
  getGateway,
  getGatewayHistoricalConfig,
  getGatewayReportConfig,
} from "../services/fleet.js";
import { DmDataModel } from "../models/data_dm.js";

const DataRouter = Router();

const DATE_REGEX =
  /\b(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4} ([01][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]\b/;

const REC_SIZE = 2;

DataRouter.get(
  "/historical/:gatewayID/:historicalID",
  validationMiddleware(
    "params",
    Joi.object({
      gatewayID: Joi.string().required(),
      historicalID: Joi.string().required(),
    })
  ),
  validationMiddleware(
    "query",
    Joi.object({
      date_start: Joi.string().pattern(DATE_REGEX).required(),
      date_end: Joi.string().pattern(DATE_REGEX).required(),
      components: Joi.alternatives(
        Joi.array().items(Joi.string()).required(),
        Joi.string().required()
      ).required(),
    })
  ),
  async (req, res) => {
    const { date_start, date_end, components } = req.query;
    const { gatewayID, historicalID } = req.params;
    const dateStart = DateTime.fromFormat(
      date_start,
      "dd/MM/yyyy HH:mm:ss"
    ).toJSDate();
    const dateEnd = DateTime.fromFormat(
      date_end,
      "dd/MM/yyyy HH:mm:ss"
    ).toJSDate();
    try {
      const gateway = await getGateway({
        customerID: req.user.customerID._id,
        id: gatewayID,
      });
      if (isNil(gateway))
        return res.status(404).json({
          ok: false,
          message: "Gateway no encontrado",
        });
      const historical = await getGatewayHistoricalConfig({
        id: historicalID,
        gatewayID: gateway._id,
      });
      if (isNil(historical))
        return res.status(404).json({
          ok: false,
          message: "Gateway no encontrado",
        });
      const result = {};
      // lectura normal en array o object

      const filtered = new Map();
      historical.components.forEach((it) => {
        if (components.includes(it.name) && it.fetch !== "compact") {
          const compArr = filtered.get(it.topic) || [];
          compArr.push(it);
          filtered.set(it.topic, compArr);
        }
      });

      const data = await IotDataModel.find({
        name: {
          $in: toArray(filtered.keys()),
        },
        date: {
          $gte: dateStart,
          $lte: dateEnd,
        },
      });
      for (let i = 0; i < data.length; i += REC_SIZE) {
        const item = data[i];
        if (!!item) {
          const components = filtered.get(item.name);
          components.forEach((component) => {
            if (!result[component.name]) {
              result[component.name] = [];
            }
            let record;
            if (component.fetch === "array") {
              record = [item.date];
              for (const param of component.params) {
                record.push(item[param]);
              }
            } else if (component.fetch === "object") {
              record = {
                date: item.date,
              };
              for (const param of component.params) {
                record[param] = item[param];
              }
            }
            result[component.name].push(record);
          });
        }
      }

      // lectura de compactos
      const filtered_compact = historical.components.filter((it) => {
        return components.includes(it.name) && it.fetch === "compact";
      });

      for (let j = 0; j < filtered_compact.length; j++) {
        const component = filtered_compact[j];
        const compactBy = component.compact_by;
        const valueExpr = `$${compactBy}`;
        const sampleSeconds = 5;
        const data = await IotDataModel.aggregate([
          {
            $match: {
              name: component.topic,
              date: { $gte: dateStart, $lte: dateEnd },
            },
          },
          { $sort: { date: 1 } },

          {
            $group: {
              _id: {
                customer: "$customer",
                gateway: "$gateway",
                name: "$name",
              },
              docs: { $push: { date: "$date", val: valueExpr } }, // <- aquí usamos el campo dinámico
            },
          },

          {
            $project: {
              runs: {
                $let: {
                  vars: {
                    acc: {
                      $reduce: {
                        input: "$docs",
                        initialValue: {
                          lastVal: null,
                          lastStart: null,
                          arr: [],
                        },
                        in: {
                          $let: {
                            vars: {
                              same: { $eq: ["$$value.lastVal", "$$this.val"] },
                              nextEnd: {
                                $add: ["$$this.date", sampleSeconds * 1000],
                              },
                            },
                            in: {
                              lastVal: "$$this.val",
                              lastStart: {
                                $cond: [
                                  "$$same",
                                  "$$value.lastStart",
                                  "$$this.date",
                                ],
                              },
                              arr: {
                                $cond: [
                                  "$$same",
                                  {
                                    $concatArrays: [
                                      {
                                        $slice: [
                                          "$$value.arr",
                                          {
                                            $subtract: [
                                              { $size: "$$value.arr" },
                                              1,
                                            ],
                                          },
                                        ],
                                      },
                                      [
                                        {
                                          $mergeObjects: [
                                            {
                                              $arrayElemAt: [
                                                "$$value.arr",
                                                {
                                                  $subtract: [
                                                    { $size: "$$value.arr" },
                                                    1,
                                                  ],
                                                },
                                              ],
                                            },
                                            { end: "$$nextEnd" },
                                          ],
                                        },
                                      ],
                                    ],
                                  },
                                  {
                                    $concatArrays: [
                                      "$$value.arr",
                                      [
                                        {
                                          val: "$$this.val",
                                          start: "$$this.date",
                                          end: "$$nextEnd",
                                        },
                                      ],
                                    ],
                                  },
                                ],
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                  in: "$$acc.arr",
                },
              },
            },
          },

          {
            $project: {
              _id: 0,
              customer: "$_id.customer",
              gateway: "$_id.gateway",
              name: "$_id.name",
              runs: 1,
            },
          },
        ]);

        result[component.name] = data[0].runs;
      }

      return res.status(200).json({
        ok: true,
        message: "La lista de datos se obtuvo correctamente.",
        data: result,
      });
    } catch (error) {
      return res.status(500).json({
        ok: false,
        message: "Ha ocurrido un error al obtener los datos del sensor.",
      });
    }
  }
);

DataRouter.get(
  "/reports/:gatewayID/:reportID",
  validationMiddleware(
    "params",
    Joi.object({
      gatewayID: Joi.string().required(),
      reportID: Joi.string().required(),
    })
  ),
  validationMiddleware(
    "query",
    Joi.object({
      date_start: Joi.string().pattern(DATE_REGEX).required(),
      date_end: Joi.string().pattern(DATE_REGEX).required(),
      components: Joi.alternatives(
        Joi.array().items(Joi.string()).required(),
        Joi.string().required()
      ).required(),
      file_type: Joi.string().valid("xlsx", "csv").default("xlsx"),
    })
  ),
  async (req, res) => {
    const { date_start, date_end, components, file_type } = req.query;
    const { gatewayID, reportID } = req.params;
    const dateStart = DateTime.fromFormat(
      date_start,
      "dd/MM/yyyy HH:mm:ss"
    ).toJSDate();
    const dateEnd = DateTime.fromFormat(
      date_end,
      "dd/MM/yyyy HH:mm:ss"
    ).toJSDate();
    try {
      const gateway = await getGateway({
        customerID: req.user.customerID._id,
        id: gatewayID,
      });
      if (isNil(gateway))
        return res.status(404).json({
          ok: false,
          message: "Gateway no encontrado",
        });
      const report = await getGatewayReportConfig({
        id: reportID,
        gatewayID: gateway._id,
      });
      if (isNil(report))
        return res.status(404).json({
          ok: false,
          message: "Gateway no encontrado",
        });

      // Obtener datos de tipo array
      const filtered = new Map();
      report.components.forEach((it) => {
        if (components.includes(it.name) && it.fetch !== "compact") {
          const compArr = filtered.get(it.topic) || [];
          compArr.push(it);
          filtered.set(it.topic, compArr);
        }
      });

      const workbook = new Excel.Workbook();
      workbook.creator = "Mintronick";
      workbook.created = new Date();
      workbook.modified = new Date();
      workbook.lastModifiedBy = "Mintronick";
      workbook.lastPrinted = new Date();
      workbook.properties.date1904 = true;
      const logoImageId = workbook.addImage({
        buffer: fs.readFileSync(
          path.join(process.cwd(), "public", "images", "logo.png")
        ),
        extension: "png",
      });
      const sheetMap = new Map();

      filtered.forEach((f) => {
        f.forEach((it) => {
          if (!sheetMap.has(it.name)) {
            const worksheet = workbook.addWorksheet(it.title);
            worksheet.addRow(" ").height = 30;
            worksheet.addImage(logoImageId, "A2:A4");
            worksheet.mergeCells("A2:A4");
            worksheet.mergeCells("B2:C4");
            worksheet.getCell("A2").value = "";
            worksheet.getCell("A2").border = {
              top: { style: "thin" },
              left: { style: "thin" },
              bottom: { style: "thin" },
              right: { style: "thin" },
            };
            worksheet.getCell("A2").border.color = { argb: "FF1a9a9b" };

            worksheet.getCell("B2").value = "Reporte - " + it.title;
            worksheet.getCell("B2").font = {
              name: "Arial",
              family: 4,
              size: 16,
              bold: true,
              color: { argb: "FF1a9a9b" },
            };
            worksheet.getCell("B2").alignment = {
              vertical: "middle",
              horizontal: "center",
            };
            worksheet.getCell("B2").border = {
              top: { style: "thin" },
              left: { style: "thin" },
              bottom: { style: "thin" },
              right: { style: "thin" },
            };
            worksheet.getCell("B2").border.color = { argb: "FF1a9a9b" };

            worksheet.columns = [
              { key: "date", width: 40 },
              ...it.params.map((param) => ({
                key: param,
                width: 40,
              })),
            ];
            const headerRow = worksheet.addRow([
              "Fecha",
              ...it.params.map((param) => param),
            ]);
            headerRow.eachCell((cell) => {
              cell.font = {
                name: "Arial",
                family: 4,
                size: 14,
                bold: true,
                color: { argb: "FFFFFFFF" },
              };
              cell.border = {
                top: { style: "thin" },
                left: { style: "thin" },
                bottom: { style: "thin" },
                right: { style: "thin" },
              };
              cell.border.color = { argb: "FFFAFAFA" };
              cell.fill = {
                type: "pattern",
                pattern: "solid",
                fgColor: { argb: "FF1a9a9b" },
              };
              cell.alignment = {
                vertical: "middle",
                horizontal: "center",
              };
            });
            sheetMap.set(it.name, worksheet);
          }
        });
      });

      const data = await IotDataModel.find({
        name: {
          $in: toArray(filtered.keys()),
        },
        date: {
          $gte: dateStart,
          $lte: dateEnd,
        },
      })
        .lean()
        .select("-__v -_id -TS -topic")
        .sort({
          date: "asc",
        });

      for (let i = 0; i < data.length; i += REC_SIZE) {
        const item = data[i];
        if (!!item) {
          const components = filtered.get(item.name);
          components.forEach((component) => {
            const worksheet = sheetMap.get(component.name);
            const row = {};
            row.date = `${item.date.toLocaleDateString(
              "es-PE"
            )} ${item.date.toLocaleTimeString("es-PE", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              fractionalSecondDigits: 3,
            })}`;

            for (let j = 0; j < component.params.length; j++) {
              const param = component.params[j];
              row[param] = item[param];
            }

            worksheet.addRow(row);
          });
        }
      }

      if (isNil(file_type) || file_type === "xlsx") {
        res.setHeader(
          "Content-Type",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );
        res.setHeader(
          "Content-Disposition",
          "attachment; filename=" + "Reporte" + Date.now() + ".xlsx"
        );
        workbook.xlsx.write(res).then(() => {
          res.end();
        });
      } else {
        res.setHeader("Content-Type", "text/csv");
        res.setHeader(
          "Content-Disposition",
          "attachment; filename=" + "Reporte" + Date.now() + ".csv"
        );
        workbook.csv.write(res).then(() => {
          res.end();
        });
      }
    } catch (error) {
      console.error("Error al generar el reporte:", error);
      return res.status(500).json({
        ok: false,
        message: "Ha ocurrido un error al obtener los datos del sensor.",
      });
    }
  }
);

DataRouter.get(
  "/errors/:gatewayID/:type",
  validationMiddleware(
    "params",
    Joi.object({
      gatewayID: Joi.string().required(),
      type: Joi.string().required(),
    })
  ),
  validationMiddleware(
    "query",
    Joi.object({
      date_start: Joi.string().pattern(DATE_REGEX).required(),
      date_end: Joi.string().pattern(DATE_REGEX).required(),
    })
  ),
  async (req, res) => {
    const { date_start, date_end } = req.query;
    const { gatewayID, type } = req.params;
    const dateStart = DateTime.fromFormat(
      date_start,
      "dd/MM/yyyy HH:mm:ss"
    ).toJSDate();
    const dateEnd = DateTime.fromFormat(
      date_end,
      "dd/MM/yyyy HH:mm:ss"
    ).toJSDate();
    try {
      const gateway = await getGateway({
        customerID: req.user.customerID._id,
        id: gatewayID,
      });
      if (isNil(gateway))
        return res.status(404).json({
          ok: false,
          message: "Gateway no encontrado",
        });

      const data = await DmDataModel.find({
        gateway: gateway.tag,
        type: type,
        date: {
          $gte: dateStart,
          $lte: dateEnd,
        },
      })
        .lean()
        .select("-__v -_id -TS")
        .sort({
          date: "desc",
        });

      return res.status(200).json({
        ok: true,
        message: "La lista de datos se obtuvo correctamente.",
        data,
      });
    } catch (error) {
      return res.status(500).json({
        ok: false,
        message: "Ha ocurrido un error al obtener los datos del sensor.",
      });
    }
  }
);

export default DataRouter;
