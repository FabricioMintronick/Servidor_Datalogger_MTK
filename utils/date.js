import { isDate } from "lodash-es";

/**
 * @param {Date | string | number} date
 * @return {Date}
 */
export function parseDate(date) {
  return isDate(date) ? date : new Date(date);
}
