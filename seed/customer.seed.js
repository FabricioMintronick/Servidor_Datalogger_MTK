import { CustomerModel } from "../models/customers.js";

export const seedCustomer = async () => {
  const customer = await CustomerModel.findOne({
    id: 1,
  });
  return (
    customer ??
    (await new CustomerModel({
      address: "Lima",
      email: "mintronick@mintronick.com",
      id: 1,
      name: "Mintronick",
    }).save())
  );
};
