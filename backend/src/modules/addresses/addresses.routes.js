const express = require('express');
const { authMiddleware } = require('../auth/auth.routes');
const pool = require('../../config/db');

const router = express.Router();

// GET /api/addresses - List user's addresses
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC',
      [req.userId]
    );
    res.json({ addresses: result.rows });
  } catch (err) {
    console.error('List addresses error:', err);
    res.status(500).json({ error: 'Failed to fetch addresses' });
  }
});

// POST /api/addresses - Create address
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { label, full_name, phone, address_line1, address_line2, city, province, postal_code, is_default } = req.body;

    if (!full_name || !phone || !address_line1 || !city || !province || !postal_code) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    // If setting as default, unset other defaults
    if (is_default) {
      await pool.query(
        'UPDATE addresses SET is_default = false WHERE user_id = $1',
        [req.userId]
      );
    }

    const result = await pool.query(
      `INSERT INTO addresses (user_id, label, full_name, phone, address_line1, address_line2, city, province, postal_code, is_default)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [req.userId, label, full_name, phone, address_line1, address_line2, city, province, postal_code, is_default || false]
    );

    res.status(201).json({ address: result.rows[0] });
  } catch (err) {
    console.error('Create address error:', err);
    res.status(500).json({ error: 'Failed to create address' });
  }
});

// PUT /api/addresses/:id - Update address
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { label, full_name, phone, address_line1, address_line2, city, province, postal_code, is_default } = req.body;

    // If setting as default, unset other defaults
    if (is_default) {
      await pool.query(
        'UPDATE addresses SET is_default = false WHERE user_id = $1',
        [req.userId]
      );
    }

    const result = await pool.query(
      `UPDATE addresses
       SET label = COALESCE($1, label),
           full_name = COALESCE($2, full_name),
           phone = COALESCE($3, phone),
           address_line1 = COALESCE($4, address_line1),
           address_line2 = COALESCE($5, address_line2),
           city = COALESCE($6, city),
           province = COALESCE($7, province),
           postal_code = COALESCE($8, postal_code),
           is_default = COALESCE($9, is_default)
       WHERE id = $10 AND user_id = $11
       RETURNING *`,
      [label, full_name, phone, address_line1, address_line2, city, province, postal_code, is_default, req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Address not found' });
    }

    res.json({ address: result.rows[0] });
  } catch (err) {
    console.error('Update address error:', err);
    res.status(500).json({ error: 'Failed to update address' });
  }
});

// DELETE /api/addresses/:id - Delete address
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Address not found' });
    }

    res.json({ message: 'Address deleted' });
  } catch (err) {
    console.error('Delete address error:', err);
    res.status(500).json({ error: 'Failed to delete address' });
  }
});

module.exports = router;
