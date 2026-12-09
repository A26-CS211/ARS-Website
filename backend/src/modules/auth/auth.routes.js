const express = require("express");
const admin = require("firebase-admin");
const jwt = require("jsonwebtoken");
const Joi = require("joi");
const pool = require("../../config/db");

const router = express.Router();

// Validation schemas
const verifyTokenSchema = Joi.object({
  idToken: Joi.string().required(),
  mode: Joi.string().valid("register", "login").default("login"),
  fullName: Joi.string().trim().max(100).allow("").optional(),
});

const updateRoleSchema = Joi.object({
  role: Joi.string().valid("user", "admin", "superadmin").required(),
});

const updateStatusSchema = Joi.object({
  status: Joi.string().valid("active", "disabled").required(),
});

const validateVerifyToken = (req, res, next) => {
  const { error } = verifyTokenSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map((d) => d.message).join(", ");
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  next();
};

const validateUpdateRole = (req, res, next) => {
  const { error } = updateRoleSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map((d) => d.message).join(", ");
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  next();
};

const validateUpdateStatus = (req, res, next) => {
  const { error } = updateStatusSchema.validate(req.body, {
    abortEarly: false,
  });
  if (error) {
    const details = error.details.map((d) => d.message).join(", ");
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  next();
};

// Utility: Generate JWT
function generateJWT(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// Utility: Verify JWT
function verifyJWT(token) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return null;
  }
}

// Middleware: Authenticate JWT
async function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Token required" });

  const payload = verifyJWT(token);
  if (!payload) return res.status(401).json({ error: "Invalid token" });

  req.userId = payload.userId;
  try {
    const result = await pool.query("SELECT status FROM users WHERE id = $1", [
      req.userId,
    ]);
    if (!result.rows[0] || result.rows[0].status !== "active") {
      return res
        .status(401)
        .json({ error: "Account is inactive or unavailable" });
    }
    next();
  } catch (err) {
    console.error("JWT account check error:", err);
    res.status(500).json({ error: "Auth check failed" });
  }
}

// Middleware: Require admin role
async function requireAdmin(req, res, next) {
  try {
    const result = await pool.query("SELECT role FROM users WHERE id = $1", [
      req.userId,
    ]);
    if (
      !result.rows[0] ||
      !["admin", "superadmin"].includes(result.rows[0].role)
    ) {
      return res.status(403).json({ error: "Admin access required" });
    }
    next();
  } catch (err) {
    res.status(500).json({ error: "Auth check failed" });
  }
}

// Middleware: Require superadmin role
async function requireSuperAdmin(req, res, next) {
  try {
    const result = await pool.query("SELECT role FROM users WHERE id = $1", [
      req.userId,
    ]);
    if (!result.rows[0] || result.rows[0].role !== "superadmin") {
      return res.status(403).json({ error: "Super admin access required" });
    }
    next();
  } catch (err) {
    res.status(500).json({ error: "Auth check failed" });
  }
}

// POST /auth/verify-id-token
router.post("/verify-id-token", validateVerifyToken, async (req, res) => {
  try {
    const { idToken, mode = "login", fullName: requestedFullName } = req.body;

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { email, name, uid } = decodedToken;
    const fullName = requestedFullName?.trim() || name || null;

    let user = await pool.query(
      "SELECT * FROM users WHERE firebase_uid = $1 OR email = $2",
      [uid, email],
    );

    if (user.rows.length === 0) {
      if (mode !== "register") {
        return res
          .status(403)
          .json({ error: "Account is not registered in this application" });
      }
      user = await pool.query(
        "INSERT INTO users (email, full_name, firebase_uid, role, status) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, full_name, role, status",
        [email, fullName, uid, "user", "active"],
      );
    } else {
      const existingUser = user.rows[0];
      if (existingUser.status !== "active")
        return res.status(403).json({ error: "Account is inactive" });
      if (mode === "register")
        return res.status(409).json({ error: "Account is already registered" });
      if (!existingUser.firebase_uid) {
        await pool.query("UPDATE users SET firebase_uid = $1 WHERE id = $2", [
          uid,
          existingUser.id,
        ]);
        existingUser.firebase_uid = uid;
      }
    }

    const userData = user.rows[0];
    res.json({
      token: generateJWT(userData.id),
      user: {
        id: userData.id,
        email: userData.email,
        name: userData.full_name,
        role: userData.role,
        status: userData.status,
      },
    });
  } catch (err) {
    console.error("Firebase token verification error:", err);
    res.status(500).json({ error: "Auth failed" });
  }
});

// GET /auth/me
router.get("/me", authMiddleware, async (req, res) => {
  const result = await pool.query(
    "SELECT id, email, full_name, role, status FROM users WHERE id = $1",
    [req.userId],
  );
  res.json({ user: result.rows[0] });
});

// PUT /auth/users/:userId/role (superadmin only)
router.put(
  "/users/:userId/role",
  authMiddleware,
  requireSuperAdmin,
  validateUpdateRole,
  async (req, res) => {
    try {
      const { userId } = req.params;
      const { role } = req.body;

      // Prevent demoting yourself
      if (parseInt(userId) === req.userId && role !== "superadmin") {
        return res.status(400).json({ error: "Cannot demote yourself" });
      }

      await pool.query("UPDATE users SET role = $1 WHERE id = $2", [
        role,
        userId,
      ]);
      res.json({
        success: true,
        message: `User ${userId} role updated to ${role}`,
      });
    } catch (err) {
      console.error("Update role error:", err);
      res.status(500).json({ error: "Failed to update role" });
    }
  },
);

// PUT /auth/users/:userId/status (superadmin only)
router.put(
  "/users/:userId/status",
  authMiddleware,
  requireSuperAdmin,
  validateUpdateStatus,
  async (req, res) => {
    try {
      const { userId } = req.params;
      const { status } = req.body;

      if (parseInt(userId, 10) === req.userId && status !== "active") {
        return res.status(400).json({ error: "Cannot disable yourself" });
      }

      const result = await pool.query(
        "UPDATE users SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, status",
        [status, userId],
      );

      if (!result.rows[0])
        return res.status(404).json({ error: "User not found" });
      res.json({ success: true, user: result.rows[0] });
    } catch (err) {
      console.error("Update user status error:", err);
      res.status(500).json({ error: "Failed to update user status" });
    }
  },
);

// GET /auth/users (admin+ only)
router.get("/users", authMiddleware, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, email, full_name, role, status, created_at FROM users ORDER BY created_at DESC",
    );
    res.json({ users: result.rows });
  } catch (err) {
    console.error("List users error:", err);
    res.status(500).json({ error: "Failed to list users" });
  }
});

module.exports = router;
module.exports.authMiddleware = authMiddleware;
module.exports.requireAdmin = requireAdmin;
module.exports.requireSuperAdmin = requireSuperAdmin;
