const ApiError = require("../utils/ApiError");

// 404 handler for unmatched routes - must be registered after all routes.
const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Central error handler - must be registered last, with 4 arguments so
// Express recognizes it as an error middleware.
const errorHandler = (err, req, res, next) => {
  let { statusCode, message } = err;

  // Prisma "unique constraint failed"
  if (err.code === "P2002") {
    statusCode = 409;
    message = `A record with this ${err.meta?.target?.join(", ") || "value"} already exists.`;
  }
  // Prisma "record not found"
  if (err.code === "P2025") {
    statusCode = 404;
    message = "The requested record was not found.";
  }

  statusCode = statusCode || 500;
  message = message || "Something went wrong on the server.";

  if (process.env.NODE_ENV === "development" && statusCode === 500) {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    details: err instanceof ApiError ? err.details : undefined,
  });
};

module.exports = { notFound, errorHandler };
