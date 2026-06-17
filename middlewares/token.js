import { isEmpty } from "lodash-es";

/**
 * @type {import("express").RequestHandler}
 */
export const searchTokenMiddleware = (req, res, next) => {
  if (!isEmpty(req.cookies.token)) {
    const token = req.cookies.token;
    req.headers["authorization"] = `Bearer ${token}`;
  }
  return next();
};
