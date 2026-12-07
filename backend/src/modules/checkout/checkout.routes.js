const express = require('express');
const Joi = require('joi');
const { authMiddleware } = require('../auth/auth.routes');
const pool = require('../../config/db');

const router = express.Router();

// Validation schema
const checkoutSchema = Joi.object({
  address_id: Joi.number().integer().required(),
  payment_method: Joi.string().valid('bank_transfer', 'qris').required(),
  notes: Joi.string().max(500).allow('').optional()
});

const validateCheckout = (req, res, next) => {
  const { error } = checkoutSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map(d => d.message).join(', ');
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  next();
};

router.post('/', authMiddleware, validateCheckout, async (req, res) => {
  const { address_id, notes } = req.body;
  let client;

  try {
    client = await pool.connect();
    await client.query('BEGIN');

    const address = await client.query(
      'SELECT id FROM addresses WHERE id = $1 AND user_id = $2',
      [address_id, req.userId],
    );
    if (!address.rows[0]) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'Address does not belong to this account' });
    }

    const cart = await client.query(
      'SELECT * FROM cart_items WHERE user_id = $1 ORDER BY created_at ASC',
      [req.userId],
    );
    if (cart.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Cart is empty' });
    }

    const orders = [];
    const invoices = [];
    for (const item of cart.rows) {
      const metadata = item.metadata || {};
      const sliceJobId = metadata.slice_job_id || null;
      const order = await client.query(
        `INSERT INTO orders (user_id, order_number, item_name, service_id, metadata, estimated_cost, notes, slice_job_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          req.userId,
          `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          item.item_name,
          item.service_id,
          item.metadata,
          Number(item.price) * Number(item.quantity || 1),
          notes || `Checkout from cart. Address ID: ${address_id}`,
          item.item_type === "3d_printing" ? sliceJobId : null,
        ],
      );
      const createdOrder = order.rows[0];
      const invoice = await client.query(
        `INSERT INTO invoices (order_id, invoice_number, amount, status)
         VALUES ($1, $2, $3, 'unpaid') RETURNING *`,
        [createdOrder.id, `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`, createdOrder.estimated_cost],
      );
      orders.push(createdOrder);
      invoices.push(invoice.rows[0]);
    }

    await client.query('DELETE FROM cart_items WHERE user_id = $1', [req.userId]);
    await client.query('COMMIT');
    res.status(201).json({ orders, invoices });
  } catch (err) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    console.error('Checkout error:', err);
    res.status(500).json({ error: 'Checkout failed' });
  } finally {
    client?.release();
  }
});

module.exports = router;
