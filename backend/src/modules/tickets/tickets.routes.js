const express = require('express');
const Joi = require('joi');
const { authMiddleware } = require('../auth/auth.routes');
const pool = require('../../config/db');

const router = express.Router();

// Validation schemas
const createTicketSchema = Joi.object({
  subject: Joi.string().max(255).required(),
  description: Joi.string().max(5000).required(),
  order_id: Joi.number().integer().optional(),
  priority: Joi.string().valid('low', 'normal', 'high', 'urgent').default('normal')
});

const updateTicketStatusSchema = Joi.object({
  status: Joi.string().valid('open', 'in_progress', 'resolved', 'closed').required()
});

const validateCreateTicket = (req, res, next) => {
  const { error } = createTicketSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map(d => d.message).join(', ');
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  next();
};

const validateUpdateTicketStatus = (req, res, next) => {
  const { error } = updateTicketStatusSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map(d => d.message).join(', ');
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  next();
};

// GET /api/tickets - List user's tickets
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT t.*, o.order_number
      FROM tickets t
      LEFT JOIN orders o ON t.order_id = o.id
      WHERE t.user_id = $1
      ORDER BY t.created_at DESC
    `, [req.userId]);

    res.json({ tickets: result.rows });
  } catch (err) {
    console.error('List tickets error:', err);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

// GET /api/tickets/:id - Get ticket details
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM tickets WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json({ ticket: result.rows[0] });
  } catch (err) {
    console.error('Get ticket error:', err);
    res.status(500).json({ error: 'Failed to fetch ticket' });
  }
});

// POST /api/tickets - Create new ticket
router.post('/', authMiddleware, validateCreateTicket, async (req, res) => {
  try {
    const { subject, description, order_id, priority } = req.body;

    // Generate ticket number
    const ticketNumber = `TKT-${Date.now()}`;

    const result = await pool.query(
      `INSERT INTO tickets (user_id, order_id, ticket_number, subject, description, priority, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [req.userId, order_id || null, ticketNumber, subject, description, priority || 'normal', 'open']
    );

    res.status(201).json({ ticket: result.rows[0] });
  } catch (err) {
    console.error('Create ticket error:', err);
    res.status(500).json({ error: 'Failed to create ticket' });
  }
});

// PUT /api/tickets/:id/status - Update ticket status (admin only)
router.put('/:id/status', authMiddleware, validateUpdateTicketStatus, async (req, res) => {
  try {
    // Check admin role
    const userCheck = await pool.query('SELECT role FROM users WHERE id = $1', [req.userId]);
    if (!userCheck.rows[0] || !['admin', 'superadmin'].includes(userCheck.rows[0].role)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { status } = req.body;

    const result = await pool.query(
      'UPDATE tickets SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json({ ticket: result.rows[0] });
  } catch (err) {
    console.error('Update ticket status error:', err);
    res.status(500).json({ error: 'Failed to update ticket' });
  }
});

// GET /api/tickets/admin/all - List all tickets (admin only)
router.get('/admin/all', authMiddleware, async (req, res) => {
  try {
    // Check admin role
    const userCheck = await pool.query('SELECT role FROM users WHERE id = $1', [req.userId]);
    if (!userCheck.rows[0] || !['admin', 'superadmin'].includes(userCheck.rows[0].role)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const result = await pool.query(`
      SELECT t.*, u.email, u.full_name, o.order_number
      FROM tickets t
      JOIN users u ON t.user_id = u.id
      LEFT JOIN orders o ON t.order_id = o.id
      ORDER BY t.created_at DESC
    `);

    res.json({ tickets: result.rows });
  } catch (err) {
    console.error('List all tickets error:', err);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

module.exports = router;
