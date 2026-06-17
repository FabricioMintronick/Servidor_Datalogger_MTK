import { GatewayModel } from "../models/gateway.js";

export const seedGateway = async (customerID) => {
  const gateway = await GatewayModel.findOne({
    tag: "A156HX",
    customerID,
  });
  return (
    gateway ??
    (await new GatewayModel({
      customerID,
      tag: "A156HX",
      name: "Sandvik EJC417",
      description: "Gateway ubicado en dumper Sandvik EJC417",
      brand: "Sandvik",
      plate: "A15-6HX",
      unity: "Mintronick",
      image: "/images/cliente1/ejc417.jpg",
    }).save())
  );
};
