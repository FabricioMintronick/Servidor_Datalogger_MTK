import { UserModel } from "../models/user.js";

export const seedCustomerUser = async (customerID) => {
  const user = await UserModel.findOne({
    customerID,
    username: "mintronick",
  });
  return (
    user ??
    (await new UserModel({
      customerID: customerID,
      name: "Administrador",
      password: "MTK_2025",
      role: "admin",
      username: "mintronick",
      email: "cristopher.salazar@mintronick.com",
    }))
  ).save();
};
