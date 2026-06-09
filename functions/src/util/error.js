const functions = require("firebase-functions");

const createError = require("http-errors");

const extCreateError = (message, metadata) => {
  const error = createError(message);
  if (metadata) {
    error.metadata = metadata;
  }
  return error;
};

const handleError = (err, res) => {
  if (!err.statusCode || err.statusCode > 500) functions.logger.error(err);

  res.status(err.statusCode || 500).json({
    status: "error",
    statusCode: err.statusCode || "500",
    message: err.message,
    metadata: err.metadata,
  });
};

module.exports = {
  UnauthorizedError: (m, metadata) =>
    extCreateError(403, m || "Unauthorized", metadata),
  UnprocessableEntity: (m, metadata) =>
    extCreateError(422, m || "UnprocessableEntity", metadata),
  Conflict: (m, metadata) => extCreateError(409, m || "Conflict", metadata),
  NoFound: (m, metadata) => extCreateError(404, m || "NoFound", metadata),
  BadRequest: (m, metadata) => extCreateError(400, m || "BadRequest", metadata),
  handleError,
};
