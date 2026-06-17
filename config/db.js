import { isNaN } from "lodash-es";
import { config as configenv } from "dotenv";
configenv();
const { SAVE_DATA_FREQUENCY_MS = 1000 } = process.env;

if (isNaN(SAVE_DATA_FREQUENCY_MS)) {
  throw new Error("La variable SAVE_DATA_FREQUENCY_MS debe ser un número.");
}

export const dbSettings = {
  saveDataFrequencyMs: SAVE_DATA_FREQUENCY_MS,
};
