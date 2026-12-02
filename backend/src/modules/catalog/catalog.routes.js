const express = require('express');
const { authMiddleware } = require('../auth/auth.routes');
const pool = require('../../config/db');

const router = express.Router();

// GET /api/catalog - List all active services
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM service_catalog WHERE active = true ORDER BY category, name'
    );
    res.json({ services: result.rows });
  } catch (err) {
    console.error('List catalog error:', err);
    res.status(500).json({ error: 'Failed to fetch catalog' });
  }
});

// GET /api/catalog/:id - Get service details
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM service_catalog WHERE id = $1',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Service not found' });
    }

    res.json({ service: result.rows[0] });
  } catch (err) {
    console.error('Get service error:', err);
    res.status(500).json({ error: 'Failed to fetch service' });
  }
});

// POST /api/catalog - Create service (admin only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const userCheck = await pool.query('SELECT role FROM users WHERE id = $1', [req.userId]);
    if (!userCheck.rows[0] || !['admin', 'superadmin'].includes(userCheck.rows[0].role)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { name, description, category, base_price, image_url, specifications } = req.body;

    if (!name || !base_price) {
      return res.status(400).json({ error: 'Name and base_price required' });
    }

    const result = await pool.query(
      `INSERT INTO service_catalog (name, description, category, base_price, image_url, specifications)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, description, category, base_price, image_url, specifications || {}]
    );

    res.status(201).json({ service: result.rows[0] });
  } catch (err) {
    console.error('Create service error:', err);
    res.status(500).json({ error: 'Failed to create service' });
  }
});

// PUT /api/catalog/:id - Update service (admin only)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const userCheck = await pool.query('SELECT role FROM users WHERE id = $1', [req.userId]);
    if (!userCheck.rows[0] || !['admin', 'superadmin'].includes(userCheck.rows[0].role)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { name, description, category, base_price, image_url, specifications, active } = req.body;

    const result = await pool.query(
      `UPDATE service_catalog
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           category = COALESCE($3, category),
           base_price = COALESCE($4, base_price),
           image_url = COALESCE($5, image_url),
           specifications = COALESCE($6, specifications),
           active = COALESCE($7, active)
       WHERE id = $8
       RETURNING *`,
      [name, description, category, base_price, image_url, specifications, active, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Service not found' });
    }

    res.json({ service: result.rows[0] });
  } catch (err) {
    console.error('Update service error:', err);
    res.status(500).json({ error: 'Failed to update service' });
  }
});

// DELETE /api/catalog/:id - Delete service (admin only)
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const userCheck = await pool.query('SELECT role FROM users WHERE id = $1', [req.userId]);
    if (!userCheck.rows[0] || !['admin', 'superadmin'].includes(userCheck.rows[0].role)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const result = await pool.query(
      'DELETE FROM service_catalog WHERE id = $1 RETURNING *',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Service not found' });
    }

    res.json({ message: 'Service deleted' });
  } catch (err) {
    console.error('Delete service error:', err);
    res.status(500).json({ error: 'Failed to delete service' });
  }
});

module.exports = router;
