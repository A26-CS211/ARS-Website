const express = require('express');
const Joi = require('joi');
const { authMiddleware } = require('../auth/auth.routes');
const pool = require('../../config/db');

const router = express.Router();

// Validation schemas
const addToCartSchema = Joi.object({
  item_type: Joi.string().valid('3d_printing', 'onsite_service').required(),
  service_id: Joi.number().integer().optional(),
  item_name: Joi.string().max(255).required(),
  price: Joi.number().min(0).required(),
  quantity: Joi.number().integer().min(1).default(1),
  metadata: Joi.object().optional()
});

const updateCartSchema = Joi.object({
  quantity: Joi.number().integer().min(1).required()
});

const validateAddToCart = (req, res, next) => {
  const { error } = addToCartSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map(d => d.message).join(', ');
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  next();
};

const validateUpdateCart = (req, res, next) => {
  const { error } = updateCartSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map(d => d.message).join(', ');
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  next();
};

// GET /api/cart - Get user's cart
router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM cart_items WHERE user_id = $1 ORDER BY created_at DESC',
      [req.userId]
    );

    const total = result.rows.reduce((sum, item) =>
      sum + parseFloat(item.price) * item.quantity, 0
    );

    res.json({
      items: result.rows,
      total: total.toFixed(2),
      count: result.rows.length
    });
  } catch (err) {
    console.error('Get cart error:', err);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
});

// POST /api/cart - Add item to cart
router.post('/', authMiddleware, validateAddToCart, async (req, res) => {
  try {
    const { item_type, service_id, item_name, price, quantity, metadata } = req.body;

    const result = await pool.query(
      `INSERT INTO cart_items (user_id, item_type, service_id, item_name, price, quantity, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [req.userId, item_type, service_id, item_name, price, quantity || 1, metadata || {}]
    );

    res.status(201).json({ item: result.rows[0] });
  } catch (err) {
    console.error('Add to cart error:', err);
    res.status(500).json({ error: 'Failed to add to cart' });
  }
});

// PUT /api/cart/:id - Update cart item quantity
router.put('/:id', authMiddleware, validateUpdateCart, async (req, res) => {
  try {
    const { quantity } = req.body;

    const result = await pool.query(
      'UPDATE cart_items SET quantity = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
      [quantity, req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    res.json({ item: result.rows[0] });
  } catch (err) {
    console.error('Update cart error:', err);
    res.status(500).json({ error: 'Failed to update cart item' });
  }
});

// DELETE /api/cart/:id - Remove item from cart
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM cart_items WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    res.json({ message: 'Item removed from cart' });
  } catch (err) {
    console.error('Delete cart item error:', err);
    res.status(500).json({ error: 'Failed to remove item' });
  }
});

// DELETE /api/cart - Clear cart
router.delete('/', authMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM cart_items WHERE user_id = $1', [req.userId]);
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    console.error('Clear cart error:', err);
    res.status(500).json({ error: 'Failed to clear cart' });
  }
});

module.exports = router;
