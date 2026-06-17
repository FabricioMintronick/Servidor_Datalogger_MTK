/**
 * @param {'body' | 'params' | 'query'} from - The part of the request to validate ('body', 'query', 'params').
 * @param {import("joi").ObjectSchema} schema - The Joi schema to validate against.
 * @returns {import("express").RequestHandler}
 */
export const validationMiddleware =
  (from = "body", schema) =>
  (req, res, next) => {
    const dataToValidate = req[from];
    const { error } = schema.validate(dataToValidate, {
      abortEarly: false,
      allowUnknown: true,
      stripUnknown: true,
    });

    if (error) {
      const errorDetails = error.details.map((detail) => detail.message);
      return res.status(400).json({
        ok: false,
        message: "Error de validación",
        errors: errorDetails,
      });
    }
    return next();
  };
