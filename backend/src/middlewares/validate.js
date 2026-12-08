// middleware to validate request bodies against Zod schemas

const validate = (schema) => (req, res, next) => {
  try {
    req.body = schema.parse(req.body);
    next();
  } catch (err) {
    return res.status(400).json({
      message: "Validation error",
      errors: (err.issues || err.errors || []).map((i) => ({
        field: Array.isArray(i.path) ? i.path.join(".") : i.path,
        message: i.message,
      })),
    });
  }
};

module.exports = validate;
