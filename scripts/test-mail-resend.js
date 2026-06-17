import "dotenv/config";

import { sendStatusMail } from "../services/mail.js";



(async () => {

  try {

    const resp = await sendStatusMail({

      subject: "[TEST] Monitor Owasys (Resend)",

      text: "Prueba OK. Si recibes esto, Resend esta funcionando desde tu servidor.",

    });

    console.log("OK:", resp);

  } catch (e) {

    console.error("ERROR:", e);

    process.exit(1);

  }

})();
