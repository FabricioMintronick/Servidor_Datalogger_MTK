import express from "express";
import ExcelJS from "exceljs";
import { IotDataModel } from "../models/data.js";

const router = express.Router();

function buildCanFilter(req, source) {
  const gateway = req.query.gateway;
  const minutes = Number(req.query.minutes || 30);
  const iface = req.query.iface;
  const pgn = req.query.pgn;

  const filter = {
    source,
    name: { $regex: "^CANFD[1-4]_", $options: "i" },
  };

  if (source === "U") {
    filter.received_at = {
      $gte: new Date(Date.now() - minutes * 60 * 1000),
    };
  }

  if (gateway) {
    filter.gateway = gateway;
  }

  if (iface && iface !== "ALL") {
    filter.name = { $regex: `^${iface}_`, $options: "i" };
  }

  if (pgn && pgn !== "ALL") {
    filter.name = { $regex: `_${pgn}$`, $options: "i" };

    if (iface && iface !== "ALL") {
      filter.name = { $regex: `^${iface}_${pgn}$`, $options: "i" };
    }
  }

  return filter;
}

// ======================================
// LISTA DE GATEWAYS QUE ENVÍAN DATOS CAN
// ======================================
router.get("/gateways", async (req, res) => {
  try {
    const gateways = await IotDataModel.distinct("gateway", {
      name: { $regex: "^CANFD[1-4]_", $options: "i" },
    });

    res.json({
      ok: true,
      count: gateways.length,
      data: gateways.sort(),
    });
  } catch (error) {
    console.error("Error en /api/dashboard/gateways:", error);
    res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
});

// ======================================
// LISTA DE PGN DISPONIBLES POR GATEWAY/CAN
// ======================================
router.get("/pgns", async (req, res) => {
  try {
    const gateway = req.query.gateway;
    const iface = req.query.iface;

    const filter = {
      name: { $regex: "^CANFD[1-4]_", $options: "i" },
    };

    if (gateway) filter.gateway = gateway;

    if (iface && iface !== "ALL") {
      filter.name = { $regex: `^${iface}_`, $options: "i" };
    }

    const names = await IotDataModel.distinct("name", filter);

    const pgns = names
      .map((name) => {
        const parts = String(name).split("_");
        return parts[1] || "";
      })
      .filter(Boolean);

    const uniquePgns = [...new Set(pgns)].sort();

    res.json({
      ok: true,
      count: uniquePgns.length,
      data: uniquePgns,
    });
  } catch (error) {
    console.error("Error en /api/dashboard/pgns:", error);
    res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
});

// ======================================
// HISTÓRICO /U
// Solo datos CANFD enviados cada 10 min
// ======================================

router.get("/history", async (req, res) => {
  try {
    const filter = buildCanFilter(req, "U");

    const data = await IotDataModel.aggregate([
      { $match: filter },
      { $sort: { received_at: -1 } },
      {
        $group: {
          _id: "$name",
          doc: { $first: "$$ROOT" },
        },
      },
      { $replaceRoot: { newRoot: "$doc" } },
      { $sort: { name: 1 } },
      { $limit: 500 },
    ]);

    res.json({
      ok: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("Error en /api/dashboard/history:", error);
    res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
});

// ======================================
// TIEMPO REAL /R
// Último dato recibido por cada PGN CANFD
// ======================================
router.get("/realtime", async (req, res) => {
  try {
    const filter = buildCanFilter(req, "R");

    const data = await IotDataModel.aggregate([
      { $match: filter },
      { $sort: { received_at: -1 } },
      {
        $group: {
          _id: "$name",
          doc: { $first: "$$ROOT" },
        },
      },
      { $replaceRoot: { newRoot: "$doc" } },
      { $sort: { name: 1 } },
      { $limit: 500 },
    ]);

    res.json({
      ok: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("Error en /api/dashboard/realtime:", error);
    res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
});


// ======================================
// EXPORTAR HISTÓRICO /U A EXCEL
// Descarga datos filtrados con fecha y hora
// ======================================
router.get("/export/history-excel", async (req, res) => {
  try {
    const gateway = req.query.gateway;
    const iface = req.query.iface;
    const pgn = req.query.pgn;
    const minutes = req.query.minutes || "30";

    const filter = {
      source: "U",
      name: { $regex: "^CANFD[1-4]_", $options: "i" },
    };

    if (gateway) {
      filter.gateway = gateway;
    }

    if (minutes !== "ALL") {
      filter.received_at = {
        $gte: new Date(Date.now() - Number(minutes) * 60 * 1000),
      };
    }

    if (iface && iface !== "ALL") {
      filter.name = { $regex: `^${iface}_`, $options: "i" };
    }

    if (pgn && pgn !== "ALL") {
      filter.name = { $regex: `_${pgn}$`, $options: "i" };

      if (iface && iface !== "ALL") {
        filter.name = { $regex: `^${iface}_${pgn}$`, $options: "i" };
      }
    }

    const data = await IotDataModel.aggregate([
      { $match: filter },
      { $sort: { received_at: -1 } },

      // Quita duplicados exactos por fecha/hora y valor recibido
      {
        $group: {
          _id: {
            gateway: "$gateway",
            name: "$name",
            LAST_DATA: "$LAST_DATA",
            COUNT: "$COUNT",
            received_at: "$received_at",
          },
          doc: { $first: "$$ROOT" },
        },
      },

      { $replaceRoot: { newRoot: "$doc" } },
      { $sort: { received_at: -1 } },
    ]);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Histórico CAN");

    worksheet.columns = [
      { header: "Gateway", key: "gateway", width: 18 },
      { header: "Name", key: "name", width: 20 },
      { header: "CAN", key: "iface", width: 12 },
      { header: "PGN", key: "pgn", width: 12 },
      { header: "SA", key: "SA", width: 10 },
      { header: "DLC", key: "DLC", width: 10 },
      { header: "LAST_DATA", key: "LAST_DATA", width: 35 },
      { header: "COUNT", key: "COUNT", width: 12 },
      { header: "FIRST_SEEN", key: "FIRST_SEEN", width: 25 },
      { header: "LAST_SEEN", key: "LAST_SEEN", width: 25 },
      { header: "Fecha CAN", key: "date", width: 25 },
      { header: "Fecha y hora recibida", key: "received_at", width: 25 },
      { header: "Source", key: "source", width: 10 },
    ];

    for (const row of data) {
      const parts = String(row.name || "").split("_");

      worksheet.addRow({
        gateway: row.gateway || "",
        name: row.name || "",
        iface: row.IFACE || parts[0] || "",
        pgn: row.PGN || parts[1] || "",
        SA: row.SA || "",
        DLC: row.DLC || "",
        LAST_DATA: row.LAST_DATA || "",
        COUNT: row.COUNT || "",
        FIRST_SEEN: row.FIRST_SEEN || "",
        LAST_SEEN: row.LAST_SEEN || "",
        date: row.date ? new Date(row.date).toLocaleString("es-PE") : "",
        received_at: row.received_at
          ? new Date(row.received_at).toLocaleString("es-PE")
          : "",
        source: row.source || "",
      });
    }

    worksheet.getRow(1).font = { bold: true };

    worksheet.autoFilter = {
      from: "A1",
      to: "M1",
    };

    const fileName = `historico_${gateway || "todos"}_${iface || "ALL"}_${pgn || "ALL"}_${minutes}min.xlsx`;

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${fileName}"`
    );

    await workbook.xlsx.write(res);
    res.end();

  } catch (error) {
    console.error("Error en /api/dashboard/export/history-excel:", error);
    res.status(500).json({
      ok: false,
      error: error.message,
    });
  }
});

export default router;
