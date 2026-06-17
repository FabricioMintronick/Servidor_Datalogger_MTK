import { isEmpty, isNil, isString, keysIn } from "lodash-es";

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * @returns {import("express").RequestHandler}
 */
export const mongoSanitizeMiddleware = (from) => (req, res, next) => {
  let body;
  switch (from) {
    case "params":
      body = req.params;
      break;
    case "query":
      body = req.query;
      break;
    default:
      body = req.body;
      break;
  }
  if (!isEmpty(body)) {
    keysIn(body).forEach((key) => {
      const value = body[key];
      if (isNil(req.sn)) req.sn = {};
      if (isString(value)) req.sn[key] = escapeRegExp(value);
    });
  }
  return next();
};
