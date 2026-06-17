import { GatewayFeatureModel } from "../models/features.js";
import { GatewayModel } from "../models/gateway.js";
import { GatewayHistoricalModel } from "../models/historical.js";
import { GatewayReportModel } from "../models/report.js";
import mongoose from "mongoose";

export async function getCustomerFleet({ id }) {
  return (
    await GatewayModel.find({
      customerID: id,
    })
  )?.map((it) => it.toObject());
}

export async function searchCustomerFleet({ keyword }) {
  const kw = new RegExp(keyword, "i");
  return (
    await GatewayModel.find({
      $or: [{ plate: kw }, { tag: kw }, { name: kw }],
    })
  )?.map((it) => it.toObject());
}

export async function getGateway({ id, customerID }) {
  return (await GatewayModel.findOne({ _id: id, customerID }))?.toObject();
}

export async function getAllGatewayFeatures({ gatewayID }) {
  return (await GatewayFeatureModel.find({ gatewayID }))?.map((it) =>
    it.toObject()
  );
}

export async function getAllGatewayReportsConfig({ gatewayID }) {
  return (await GatewayReportModel.find({ gatewayID }))?.map((it) =>
    it.toObject()
  );
}

export async function getAllGatewayHistoricalConfig({ gatewayID }) {
  return (await GatewayHistoricalModel.find({ gatewayID }))?.map((it) =>
    it.toObject()
  );
}

export async function getGatewayHistoricalConfig({ gatewayID, id }) {
  return (
    await GatewayHistoricalModel.findOne({ gatewayID, _id: id })
  )?.toObject();
}

export async function getGatewayReportConfig({ gatewayID, id }) {
  return (await GatewayReportModel.findOne({ gatewayID, _id: id }))?.toObject();
}

export async function getGatewayName({ idOrTag, customerID = null }) {
  const filter = {};

  if (customerID && mongoose.Types.ObjectId.isValid(customerID)) {
    filter.customerID = customerID;
  }

  if (mongoose.Types.ObjectId.isValid(idOrTag)) {
    filter._id = idOrTag;
  } else {
    filter.$or = [{ tag: idOrTag }, { plate: idOrTag }];
  }

  const doc = await GatewayModel.findOne(filter).select("name").lean();
  return doc?.name ?? null;
}