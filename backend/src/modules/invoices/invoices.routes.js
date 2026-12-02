const express = require('express');
const { authMiddleware } = require('../auth/auth.routes');
const pool = require('../../config/db');

const router = express.Router();

// GET /api/invoices - List user's invoices
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT i.*, o.order_number, o.item_name
      FROM invoices i
      JOIN orders o ON i.order_id = o.id
      WHERE o.user_id = $1
      ORDER BY i.created_at DESC
    `, [req.userId]);

    res.json({ invoices: result.rows });
  } catch (err) {
    console.error('List invoices error:', err);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// GET /api/invoices/:id - Get invoice details
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT i.*, o.order_number, o.item_name, o.user_id
      FROM invoices i
      JOIN orders o ON i.order_id = o.id
      WHERE i.id = $1
    `, [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // Check ownership
    if (result.rows[0].user_id !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ invoice: result.rows[0] });
  } catch (err) {
    console.error('Get invoice error:', err);
    res.status(500).json({ error: 'Failed to fetch invoice' });
  }
});

// POST /api/invoices - Create invoice (admin only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    // Check admin role
    const userCheck = await pool.query('SELECT role FROM users WHERE id = $1', [req.userId]);
    if (!userCheck.rows[0] || !['admin', 'superadmin'].includes(userCheck.rows[0].role)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { order_id, amount, due_date } = req.body;

    if (!order_id || !amount) {
      return res.status(400).json({ error: 'Order ID and amount required' });
    }

    // Generate invoice number
    const invoiceNumber = `INV-${Date.now()}`;

    const result = await pool.query(
      `INSERT INTO invoices (order_id, invoice_number, amount, due_date, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [order_id, invoiceNumber, amount, due_date, 'unpaid']
    );

    res.status(201).json({ invoice: result.rows[0] });
  } catch (err) {
    console.error('Create invoice error:', err);
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

// PUT /api/invoices/:id/pay - Mark invoice as paid
router.put('/:id/pay', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(`
      UPDATE invoices
      SET status = 'paid', paid_at = NOW()
      WHERE id = $1
      RETURNING *
    `, [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.json({ invoice: result.rows[0] });
  } catch (err) {
    console.error('Pay invoice error:', err);
    res.status(500).json({ error: 'Failed to update invoice' });
  }
});

module.exports = router;
