const express = require('express');
const admin = require('firebase-admin');
const jwt = require('jsonwebtoken');
const pool = require('../../config/db');

const router = express.Router();

// Utility: Generate JWT
function generateJWT(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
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
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token required' });

  const payload = verifyJWT(token);
  if (!payload) return res.status(401).json({ error: 'Invalid token' });

  req.userId = payload.userId;
  next();
}

// Middleware: Require admin role
async function requireAdmin(req, res, next) {
  try {
    const result = await pool.query('SELECT role FROM users WHERE id = $1', [req.userId]);
    if (!result.rows[0] || !['admin', 'superadmin'].includes(result.rows[0].role)) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    next();
  } catch (err) {
    res.status(500).json({ error: 'Auth check failed' });
  }
}

// Middleware: Require superadmin role
async function requireSuperAdmin(req, res, next) {
  try {
    const result = await pool.query('SELECT role FROM users WHERE id = $1', [req.userId]);
    if (!result.rows[0] || result.rows[0].role !== 'superadmin') {
      return res.status(403).json({ error: 'Super admin access required' });
    }
    next();
  } catch (err) {
    res.status(500).json({ error: 'Auth check failed' });
  }
}

// POST /auth/verify-id-token
router.post('/verify-id-token', async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ error: 'Token required' });

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { email, name, uid } = decodedToken;

    let user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

    if (user.rows.length === 0) {
      user = await pool.query(
        'INSERT INTO users (email, full_name, firebase_uid, role) VALUES ($1, $2, $3, $4) RETURNING id, email, full_name, role',
        [email, name, uid, 'user']
      );
    } else if (!user.rows[0].firebase_uid) {
      await pool.query('UPDATE users SET firebase_uid = $1 WHERE email = $2', [uid, email]);
      user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    }

    const userData = user.rows[0];
    res.json({
      token: generateJWT(userData.id),
      user: {
        id: userData.id,
        email: userData.email,
        name: userData.full_name,
        role: userData.role
      }
    });
  } catch (err) {
    console.error('Firebase token verification error:', err);
    res.status(500).json({ error: 'Auth failed' });
  }
});

// GET /auth/me
router.get('/me', authMiddleware, async (req, res) => {
  const result = await pool.query('SELECT id, email, full_name, role FROM users WHERE id = $1', [req.userId]);
  res.json({ user: result.rows[0] });
});

// PUT /auth/users/:userId/role (superadmin only)
router.put('/users/:userId/role', authMiddleware, requireSuperAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['user', 'admin', 'superadmin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    // Prevent demoting yourself
    if (parseInt(userId) === req.userId && role !== 'superadmin') {
      return res.status(400).json({ error: 'Cannot demote yourself' });
    }

    await pool.query('UPDATE users SET role = $1 WHERE id = $2', [role, userId]);
    res.json({ success: true, message: `User ${userId} role updated to ${role}` });
  } catch (err) {
    console.error('Update role error:', err);
    res.status(500).json({ error: 'Failed to update role' });
  }
});

// GET /auth/users (admin+ only)
router.get('/users', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, email, full_name, role, created_at FROM users ORDER BY created_at DESC');
    res.json({ users: result.rows });
  } catch (err) {
    console.error('List users error:', err);
    res.status(500).json({ error: 'Failed to list users' });
  }
});

module.exports = router;
module.exports.authMiddleware = authMiddleware;
module.exports.requireAdmin = requireAdmin;
module.exports.requireSuperAdmin = requireSuperAdmin;
