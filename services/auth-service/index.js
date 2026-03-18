require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const {
  db,
  authMiddleware,
  requireRole,
  errorHandler,
  logger,
  validate,
} = require("../../shared");

const app = express();
const PORT = process.env.AUTH_SERVICE_PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "healthy", service: "auth-service" });
});

// Register
app.post("/api/auth/register", validate("register"), async (req, res, next) => {
  try {
    const { email, password, name, role } = req.body;

    const existing = await db.User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await db.User.create({
      email,
      password: hashedPassword,
      name,
      role: role || "recruiter",
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
    );

    logger.info(`User registered: ${email} (${role})`);
    res.status(201).json({
      message: "Registration successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Login
app.post("/api/auth/login", validate("login"), async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await db.User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: "User not found!" });
    }

    if (!user.is_active) {
      return res.status(403).json({ error: "Account is deactivated" });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
    );

    logger.info(`User logged in: ${email}`);
    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

// Get current user
app.get("/api/auth/me", authMiddleware, async (req, res, next) => {
  try {
    const user = await db.User.findByPk(req.user.id, {
      attributes: { exclude: ["password"] },
    });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

// List all users (admin only)
app.get(
  "/api/auth/users",
  authMiddleware,
  requireRole("admin"),
  async (req, res, next) => {
    try {
      const users = await db.User.findAll({
        attributes: { exclude: ["password"] },
        order: [["created_at", "DESC"]],
      });
      res.json({ users });
    } catch (err) {
      next(err);
    }
  },
);

// Update user role (admin only)
app.put(
  "/api/auth/users/:id/role",
  authMiddleware,
  requireRole("admin"),
  async (req, res, next) => {
    try {
      const { role } = req.body;
      if (!["admin", "recruiter"].includes(role)) {
        return res.status(400).json({ error: "Invalid role" });
      }

      const user = await db.User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      await user.update({ role });
      logger.info(`User ${user.email} role updated to ${role}`);
      res.json({
        message: "Role updated",
        user: { id: user.id, email: user.email, role: user.role },
      });
    } catch (err) {
      next(err);
    }
  },
);

// Toggle user active status (admin only)
app.put(
  "/api/auth/users/:id/status",
  authMiddleware,
  requireRole("admin"),
  async (req, res, next) => {
    try {
      const user = await db.User.findByPk(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      await user.update({ is_active: !user.is_active });
      res.json({
        message: `User ${user.is_active ? "activated" : "deactivated"}`,
        user: { id: user.id, is_active: user.is_active },
      });
    } catch (err) {
      next(err);
    }
  },
);

app.use(errorHandler);

// Start server
const start = async () => {
  try {
    await db.sequelize.authenticate();
    logger.info("Database connected");
    await db.sequelize.sync({ alter: false });

    app.listen(PORT, () => {
      logger.info(`🔐 Auth Service running on port ${PORT}`);
    });
  } catch (err) {
    logger.error("Failed to start Auth Service:", err);
    process.exit(1);
  }
};

start();

module.exports = app;
