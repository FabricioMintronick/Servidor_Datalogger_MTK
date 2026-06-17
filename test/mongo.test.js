import { strict as assert } from "assert";
import { initializeMongoose } from "../services/mongoose.js";
import { CustomerModel } from "../models/customers.js";
import { GatewayModel } from "../models/gateway.js";
import { UserModel } from "../models/user.js";
import mongoose from "mongoose";
import { GatewayFeatureModel } from "../models/features.js";
import { GatewayHistoricalModel } from "../models/historical.js";
import { GatewayReportModel } from "../models/report.js";

describe.skip("Probar adición de entidades", () => {
  beforeEach(async () => {
    await initializeMongoose();
  });
  afterEach(async () => {
    await mongoose.disconnect();
  });
  it("Cliente debe contener email", async function () {
    const customer = await CustomerModel.findOne({
      id: 1,
    });
    if (!!customer) {
      assert.equal(customer.email, "customer@gmail.com");
    } else {
      try {
        const newCustomer = await CustomerModel.create({
          address: "Lima",
          email: "customer1@gmail.com",
          id: 1,
          name: "Cliente 1",
          lastname: "a",
          phone: "987654321",
        });
        assert.equal(newCustomer.email, "customer@gmail.com");
      } catch (error) {
        assert.fail("Ocurrió un errror." + error.message);
      }
    }
  });
  it("Gateway debe pertenecer a cliente", async function () {
    const gateway = await GatewayModel.findOne({
      tag: "A1234",
    });
    const customer = await CustomerModel.findOne({
      id: 1,
    });
    if (!!gateway) {
      assert.equal(gateway.customerID.toString(), customer._id.toString());
    } else {
      try {
        const gateway = await GatewayModel.create({
          customerID: customer._id,
          tag: "A1234",
          name: "Gateway 1234",
        });
        assert.equal(
          gateway.customerID._id.toString(),
          customer._id.toString()
        );
      } catch (error) {
        assert.fail("Ocurrió un error. " + error.message);
      }
    }
  });

  it("Comprobar usuario pertenece a cliente", async function () {
    const customer = await CustomerModel.findOne({
      id: 1,
    });
    const usuario = await UserModel.findOne({
      username: "cristopher",
    });
    if (!!usuario) {
      assert.equal(usuario.customerID.toString(), customer._id.toString());
    } else {
      const usuario = await UserModel.create({
        customerID: customer._id,
        name: "Cristopher Edú",
        lastname: "Salazar",
        password: "123456",
        role: "admin",
        username: "cristopher",
        email: "salazar6cristopher@gmail.com",
      });
      assert.equal(usuario.customerID.toString(), customer._id.toString());
    }
  });
  it("Comprobar contraseñas son iguales", async function () {
    const usuario = await UserModel.findOne({
      username: "cristopher",
    });
    assert.equal(await usuario.checkPassword("123456"), true);
  });
  it("Insertar gateway feature o ya existe", async function () {
    const gateway = await GatewayModel.findOne({
      tag: "A1234",
    });
    const feature = await GatewayFeatureModel.findOne({
      gatewayID: gateway._id,
      name: "Tracking",
    });
    if (!!feature) {
      assert.equal(feature.name, "Tracking");
    } else {
      const feature = await GatewayFeatureModel.create({
        gatewayID: gateway._id,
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
                  html: '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="64px" height="40px" viewBox="-4 0 36 36" version="1.1" fill="#000000">\r\n\r\n<g id="SVGRepo_bgCarrier" stroke-width="0"/>\r\n\r\n<g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"/>\r\n\r\n<g id="SVGRepo_iconCarrier"> <!-- Uploaded to: SVG Repo, www.svgrepo.com, Transformed by: SVG Repo Mixer Tools --> <title>map-marker</title> <desc>Created with Sketch.</desc> <defs> </defs> <g id="Vivid.JS" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd"> <g id="Vivid-Icons" transform="translate(-125.000000, -643.000000)"> <g id="Icons" transform="translate(37.000000, 169.000000)"> <g id="map-marker" transform="translate(78.000000, 468.000000)"> <g transform="translate(10.000000, 6.000000)"> <path d="M14,0 C21.732,0 28,5.641 28,12.6 C28,23.963 14,36 14,36 C14,36 0,24.064 0,12.6 C0,5.641 6.268,0 14,0 Z" id="Shape" fill="#e59e10"> </path> <circle id="Oval" fill="#212121" fill-rule="nonzero" cx="14" cy="14" r="7"> </circle> </g> </g> </g> </g> </g> </g>\r\n\r\n</svg>',

                  iconSize: [64, 40],
                  iconAnchor: [32, 40],
                  popupAnchor: [0, -40],
                },
              },
            ],
          },
        ],
      });
      assert.equal(feature.name, "Tracking");
    }
  });
  it("Insertar historico o existe", async function () {
    const gateway = await GatewayModel.findOne({
      tag: "A1234",
    });
    const historico = await GatewayHistoricalModel.findOne({
      gatewayID: gateway._id,
      name: "ENGINE",
    });
    if (!!historico) {
      assert.equal(historico.params, "ALL");
    } else {
      const historico = await GatewayHistoricalModel.create({
        gatewayID: gateway._id,
        name: "ENGINE",
        label: "Motor",
        params: "ALL",
      });
      assert.equal(historico.params, "ALL");
    }
  });
  it("Insertar reporte o existe", async function () {
    const gateway = await GatewayModel.findOne({
      tag: "A1234",
    });
    const reporte = await GatewayReportModel.findOne({
      gatewayID: gateway._id,
      name: "ENGINE",
    });
    if (!!reporte) {
      assert.equal(reporte.params, "ALL");
    } else {
      const reporte = await GatewayReportModel.create({
        gatewayID: gateway._id,
        name: "ENGINE",
        label: "Motor",
        params: "ALL",
      });
      assert.equal(reporte.params, "ALL");
    }
  });
});
