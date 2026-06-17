import { UserModel } from "../models/user.js";

export const findUserByUsername = async ({ username }) =>
  await UserModel.findOne({
    username,
  }).populate("customerID");

export const findUserById = async ({ id }) =>
  (await UserModel.findById(id).populate("customerID"))?.toObject();

export async function getLastUserEmail() {
  const doc = await UserModel.findOne({}, { email: 1, _id: 0 })

    .sort({ createdAt: -1 }) // usa el timestamp del ObjectId
    .lean();
  return doc?.email || null;
}
