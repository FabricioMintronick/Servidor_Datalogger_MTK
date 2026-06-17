import { config } from "dotenv";

import path from "path";

import { fileURLToPath } from "url";



const __filename = fileURLToPath(import.meta.url);

const __dirname = path.dirname(__filename);



// Carga /home/ot/api/.env aunque ejecutes desde otro directorio

config({ path: path.resolve(__dirname, "..", ".env") });

import { sendMail } from "../services/mail.service.js";

async function main() {

 console.log("MAIL_FROM =", process.env.MAIL_FROM);

  console.log("MAIL_TO =", process.env.MAIL_TO);

  const r = await sendMail({

    subject: "[TEST] Monitor Mintronick OK",

    text: "PRUEBA DE CORREO OK",

  });



  console.log("OK:", r);

}



main().catch(err => {

  console.error("ERROR:", err.message);

  process.exit(1);

});
