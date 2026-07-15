const { PrismaClient } = require("@prisma/client");

// Reuse a single PrismaClient instance across the app (recommended by Prisma
// docs) to avoid exhausting the database connection pool in dev with
// hot-reload, and to keep one connection pool in production.
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
});

module.exports = prisma;
