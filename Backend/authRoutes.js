const express = require('express');
const admin = require('firebase-admin');
const jwt = require('jsonwebtoken');
const pool = require('./config/db');
const bcrypt = require('bcrypt');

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

// POST /auth/google
router.post('/google', async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ error: 'Token required' });

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { email, name, uid } = decodedToken;

    let user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

    if (user.rows.length === 0) {
      user = await pool.query(
        'INSERT INTO users (email, full_name, firebase_uid) VALUES ($1, $2, $3) RETURNING id, email, full_name',
        [email, name, uid]
      );
    } else if (!user.rows[0].firebase_uid) {
      await pool.query('UPDATE users SET firebase_uid = $1 WHERE email = $2', [uid, email]);
    }

    const userData = user.rows[0];
    res.json({ token: generateJWT(userData.id), user: { id: userData.id, email: userData.email, name: userData.full_name } });
  } catch (err) {
    console.error('Google auth error:', err);
    res.status(500).json({ error: 'Auth failed' });
  }
});

// POST /auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, fullName } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (email, full_name, password_hash) VALUES ($1, $2, $3) RETURNING id, email, full_name',
      [email, fullName, passwordHash]
    );
    res.status(201).json({ token: generateJWT(result.rows[0].id), user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0 || !(await bcrypt.compare(password, result.rows[0].password_hash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    res.json({ token: generateJWT(result.rows[0].id), user: { id: result.rows[0].id, email: result.rows[0].email, name: result.rows[0].full_name } });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// GET /auth/me
router.get('/me', authMiddleware, async (req, res) => {
  const result = await pool.query('SELECT id, email, full_name FROM users WHERE id = $1', [req.userId]);
  res.json({ user: result.rows[0] });
});

module.exports = router;