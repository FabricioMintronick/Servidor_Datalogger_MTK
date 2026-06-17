import { isNil } from "lodash-es";
import passport from "passport";

/**
 *
 * @type {import("express").RequestHandler}
 */
export const passportAuthMiddleware = (req, res, next) => {
  passport.authenticate("bearer", function (err, user, info) {
    if (!isNil(err) && err?.message !== "404") {
      return next(err);
    }
    if (!user || !isNil(err)) {
      return res.status(401).json({
        ok: false,
        message: "No tienes autorizacion.",
      });
    }
    const userCpy = { ...user };
    delete userCpy.password;
    req.user = userCpy;
    return next();
  })(req, res, next);
};
