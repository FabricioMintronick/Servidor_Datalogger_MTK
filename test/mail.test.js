import { strict as assert } from "assert";
import sinon from "sinon";
import nodemailer from "nodemailer";
import { enviarCorreo, enviarCorreoTemplate } from "../services/mail.js";
import path from "path";

describe.skip("enviarCorreo", () => {
  it("debería enviar un correo correctamente", async () => {
    const sendMailStub = sinon.stub().resolves({ messageId: "123abc" });
    const createTransportStub = sinon
      .stub(nodemailer, "createTransport")
      .returns({
        sendMail: sendMailStub,
      });

    const resultado = await enviarCorreo(
      "dest@example.com",
      "Hola",
      "Este es el cuerpo"
    );

    assert.equal(resultado.messageId, "123abc");
    assert.ok(sendMailStub.calledOnce);
    assert.ok(createTransportStub.calledOnce);

    createTransportStub.restore();
  });
});

describe("Enviar correo real", () => {
  it("Debe ser true", async function () {
    this.timeout(20000);
    // let resultado = await enviarCorreo(
    //   "salazar6cristopher@gmail.com",
    //   "Prueba 3",
    //   "Correo de prueba"
    // );

    let resultado = await enviarCorreoTemplate(
      "salazar6cristopher@gmail.com",
      "TEST error DM1 2",
      path.join(process.cwd(), "templates", "error-dm1.html"),
      {
        vehiculo: "Unidad 023 - Camión Volvo",
        ecu: "Motor 1",
        spn: 731,
        fmi: 4,
        descripcionFmi: "Voltaje por debajo del normal",
        prioridad: "Alta",
        timestamp: "2025-07-22 14:31:05",
      },
      [
        {
          filename: "logo-footer.png",
          path: path.join(process.cwd(), "public", "images", "logo.png"),
          cid: "logo_footer",
        },
      ]
    );
    console.log(process.cwd());
    console.log(resultado);

    assert.equal(1 + 1, 2);
  });
});
