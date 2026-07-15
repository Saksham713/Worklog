const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const prisma = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { requireFields } = require("../utils/validators");

const SALT_ROUNDS = 10;

const signToken = (user) =>
  jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// POST /api/auth/register
// Creates a login account. If role === STUDENT, also creates the linked
// Student profile (name, company, internship dates) used by the dashboard.
const register = asyncHandler(async (req, res) => {
  const { email, password, role, name, company, internshipStart, internshipEnd, totalWeeks } =
    req.body;

  requireFields(req.body, ["email", "password", "role", "name"]);

  if (!["STUDENT", "FACULTY"].includes(role)) {
    throw new ApiError(400, "role must be STUDENT or FACULTY");
  }
  if (password.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters long");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ApiError(409, "An account with this email already exists.");

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role,
      student:
        role === "STUDENT"
          ? {
              create: {
                name,
                company: company || null,
                internshipStart: internshipStart ? new Date(internshipStart) : null,
                internshipEnd: internshipEnd ? new Date(internshipEnd) : null,
                totalWeeks: totalWeeks ? Number(totalWeeks) : 0,
              },
            }
          : undefined,
    },
    include: { student: true },
  });

  const token = signToken(user);
  res.status(201).json({
    success: true,
    message: "Account created successfully.",
    data: { token, user: sanitizeUser(user) },
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  requireFields(req.body, ["email", "password"]);

  const user = await prisma.user.findUnique({
    where: { email },
    include: { student: true },
  });
  if (!user) throw new ApiError(401, "Invalid email or password.");

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) throw new ApiError(401, "Invalid email or password.");

  const token = signToken(user);
  res.json({
    success: true,
    message: "Logged in successfully.",
    data: { token, user: sanitizeUser(user) },
  });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: { student: true },
  });
  if (!user) throw new ApiError(404, "User not found.");
  res.json({ success: true, data: { user: sanitizeUser(user) } });
});

// Strips the password hash before sending a user object to the client.
const sanitizeUser = (user) => {
  const { passwordHash, ...safe } = user;
  return safe;
};

module.exports = { register, login, getMe };
