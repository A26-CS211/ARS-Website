const express = require('express');
const Joi = require('joi');
const { authMiddleware } = require('../auth/auth.routes');
const pool = require('../../config/db');

const router = express.Router();

// Validation schemas
const createAddressSchema = Joi.object({
  label: Joi.string().valid('Rumah', 'Kantor', 'Lainnya').required(),
  full_name: Joi.string().max(100).required(),
  phone: Joi.string().pattern(/^[0-9+\-()\s]{8,20}$/).required(),
  address_line1: Joi.string().max(255).required(),
  address_line2: Joi.string().max(255).allow('').optional(),
  city: Joi.string().max(100).required(),
  province: Joi.string().max(100).required(),
  postal_code: Joi.string().pattern(/^\d{5}$/).required(),
  is_default: Joi.boolean().default(false)
});

const updateAddressSchema = Joi.object({
  label: Joi.string().valid('Rumah', 'Kantor', 'Lainnya').optional(),
  full_name: Joi.string().max(100).optional(),
  phone: Joi.string().pattern(/^[0-9+\-()\s]{8,20}$/).optional(),
  address_line1: Joi.string().max(255).optional(),
  address_line2: Joi.string().max(255).allow('').optional(),
  city: Joi.string().max(100).optional(),
  province: Joi.string().max(100).optional(),
  postal_code: Joi.string().pattern(/^\d{5}$/).optional(),
  is_default: Joi.boolean().optional()
}).min(1);

const validateCreateAddress = (req, res, next) => {
  const { error } = createAddressSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map(d => d.message).join(', ');
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  next();
};

const validateUpdateAddress = (req, res, next) => {
  const { error } = updateAddressSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map(d => d.message).join(', ');
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  next();
};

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
router.post('/', authMiddleware, validateCreateAddress, async (req, res) => {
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
router.put('/:id', authMiddleware, validateUpdateAddress, async (req, res) => {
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
