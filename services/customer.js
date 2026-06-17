import { CustomerModel } from "../models/customers.js";

export async function getCustomerByUser({ customerID }) {
  return await CustomerModel.findById(customerID);
}
