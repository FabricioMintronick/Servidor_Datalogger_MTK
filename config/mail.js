import { isNil } from "lodash-es";
import { config as configenv } from "dotenv";
configenv();

const {
  MAIL_USER,
  MAIL_CLIENT_ID,
  MAIL_CLIENT_SECRET,
  MAIL_ACCESS_TOKEN,
  MAIL_REFRESH_TOKEN,
  MAIL_SENDER,
  MAIL_TENANT_ID,
} = process.env;

if (
  isNil(MAIL_USER) ||
  isNil(MAIL_CLIENT_ID) ||
  isNil(MAIL_CLIENT_SECRET) ||
  isNil(MAIL_REFRESH_TOKEN) ||
  isNil(MAIL_SENDER) ||
  isNil(MAIL_TENANT_ID)
) {
 // console.warn(
   // `Las variables MAIL_USER, MAIL_SENDER, MAIL_CLIENT_ID, MAIL_CLIENT_SECRET, MAIL_ACCESS_TOKEN, MAIL_REFRESH_TOKEN, MAIL_TENANT_ID 
   // son requeridas para conectarse al cliente de correo electrónico.`
 // );
}

export const mailSettings = {
  user: MAIL_USER,
  clientId: MAIL_CLIENT_ID,
  clientSecret: MAIL_CLIENT_SECRET,
  accessToken: MAIL_ACCESS_TOKEN,
  refreshToken: MAIL_REFRESH_TOKEN,
  sender: MAIL_SENDER,
  tenantId: MAIL_TENANT_ID,
};
