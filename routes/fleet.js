import { Router } from "express";
import {
  getAllGatewayFeatures,
  getAllGatewayHistoricalConfig,
  getAllGatewayReportsConfig,
  getCustomerFleet,
  getGateway,
  searchCustomerFleet,
} from "../services/fleet.js";
import logger from "../logger.js";
import { isNil } from "lodash-es";
import { mongoSanitizeMiddleware } from "../middlewares/sanitize.js";
import { validationMiddleware } from "../middlewares/validation.js";
import Joi from "joi";
const FleetRouter = Router();

FleetRouter.get("/", async (req, res) => {
  try {
    const fleet = await getCustomerFleet({
      id: req.user.customerID._id,
    });
    return res.status(200).json({
      ok: true,
      message: "Flota obtenida correctamente.",
      data: fleet,
    });
  } catch (error) {
    logger.error("[FLEET] Error al obtener la flota: " + error.message);
    return res.status(500).json({
      ok: false,
      message: "Ocurrió un error interno.",
    });
  }
});

FleetRouter.get(
  "/search",
  mongoSanitizeMiddleware("query"),
  async (req, res) => {
    try {
      const { keyword } = req.sn;
      const fleet = await searchCustomerFleet({
        keyword,
      });
      return res.status(200).json({
        ok: true,
        message: "Flota obtenida correctamente.",
        data: fleet,
      });
    } catch (error) {
      logger.error("[FLEET] Error al buscar en la flota: " + error.message);
      return res.status(500).json({
        ok: false,
        message: "Ocurrió un error interno.",
      });
    }
  }
);

FleetRouter.get("/:gatewayId", async (req, res) => {
  try {
    const { gatewayId } = req.params;

    const gateway = await getGateway({
      customerID: req.user.customerID._id,
      id: gatewayId,
    });
    if (isNil(gateway))
      return res.status(404).json({
        ok: false,
        message: "Gateway no encontrado",
      });
    return res.status(200).json({
      ok: true,
      message: "Flota obtenida correctamente.",
      data: gateway,
    });
  } catch (error) {
    logger.error("[FLEET gw] Error al obtener el gateway: " + error.message);
    return res.status(500).json({
      ok: false,
      message: "Ocurrió un error interno.",
    });
  }
});

FleetRouter.get(
  "/:gatewayId/features",
  validationMiddleware(
    "params",
    Joi.object({
      gatewayId: Joi.string().required(),
    })
  ),
  async (req, res) => {
    try {
      const { gatewayId } = req.params;

      const gateway = await getGateway({
        customerID: req.user.customerID._id,
        id: gatewayId,
      });
      if (isNil(gateway))
        return res.status(404).json({
          ok: false,
          message: "Gateway no encontrado",
        });
      const features = await getAllGatewayFeatures({
        gatewayID: gateway._id,
      });
      return res.status(200).json({
        ok: true,
        message: "Características obtenidas correctamente.",
        data: features,
      });
    } catch (error) {
      logger.error("[FLEET gw features] Error al obtener: " + error.message);
      return res.status(500).json({
        ok: false,
        message: "Ocurrió un error interno.",
      });
    }
  }
);

FleetRouter.get(
  "/:gatewayId/reports",
  validationMiddleware(
    "params",
    Joi.object({
      gatewayId: Joi.string().required(),
    })
  ),
  async (req, res) => {
    try {
      const { gatewayId } = req.params;

      const gateway = await getGateway({
        customerID: req.user.customerID._id,
        id: gatewayId,
      });
      if (isNil(gateway))
        return res.status(404).json({
          ok: false,
          message: "Gateway no encontrado",
        });
      const features = await getAllGatewayReportsConfig({
        gatewayID: gateway._id,
      });
      return res.status(200).json({
        ok: true,
        message: "Características obtenidas correctamente.",
        data: features,
      });
    } catch (error) {
      logger.error("[FLEET gw reports] Error al obtener: " + error.message);
      return res.status(500).json({
        ok: false,
        message: "Ocurrió un error interno.",
      });
    }
  }
);

FleetRouter.get(
  "/:gatewayId/historical",
  validationMiddleware(
    "params",
    Joi.object({
      gatewayId: Joi.string().required(),
    })
  ),
  async (req, res) => {
    try {
      const { gatewayId } = req.params;

      const gateway = await getGateway({
        customerID: req.user.customerID._id,
        id: gatewayId,
      });
      if (isNil(gateway))
        return res.status(404).json({
          ok: false,
          message: "Gateway no encontrado",
        });
      const features = await getAllGatewayHistoricalConfig({
        gatewayID: gateway._id,
      });
      return res.status(200).json({
        ok: true,
        message: "Características obtenidas correctamente.",
        data: features,
      });
    } catch (error) {
      logger.error("[FLEET gw historical] Error al obtener: " + error.message);
      return res.status(500).json({
        ok: false,
        message: "Ocurrió un error interno.",
      });
    }
  }
);

export default FleetRouter;
