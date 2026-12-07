const express = require('express');
const Joi = require('joi');
const { authMiddleware, requireAdmin } = require('../auth/auth.routes');
const pool = require('../../config/db');
const { persistSliceJob } = require('../../services/slicerService');

const router = express.Router();

// Validation schemas
const submitProofSchema = Joi.object({
  payment_note: Joi.string().max(255).allow('').optional(),
  payment_proof_url: Joi.string().uri().required()
});

const verifyInvoiceSchema = Joi.object({
  decision: Joi.string().valid('approve', 'reject').required(),
  payment_note: Joi.string().max(255).allow('').optional()
});

const validateSubmitProof = (req, res, next) => {
  const { error } = submitProofSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map(d => d.message).join(', ');
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  next();
};

const validateVerifyInvoice = (req, res, next) => {
  const { error } = verifyInvoiceSchema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map(d => d.message).join(', ');
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  next();
};

const invoiceQuery = `
  SELECT i.*, o.order_number, o.item_name, o.user_id, u.email, u.full_name
  FROM invoices i
  JOIN orders o ON i.order_id = o.id
  JOIN users u ON o.user_id = u.id`;

router.get('/', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(`${invoiceQuery} WHERE o.user_id = $1 ORDER BY i.created_at DESC`, [req.userId]);
    res.json({ invoices: result.rows });
  } catch (err) {
    console.error('List invoices error:', err);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

router.get('/admin/pending', authMiddleware, requireAdmin, async (_req, res) => {
  try {
    const result = await pool.query(`${invoiceQuery} WHERE i.status = 'pending_verification' ORDER BY i.created_at ASC`);
    res.json({ invoices: result.rows });
  } catch (err) {
    console.error('List pending invoices error:', err);
    res.status(500).json({ error: 'Failed to fetch pending payments' });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(`${invoiceQuery} WHERE i.id = $1`, [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Invoice not found' });
    if (result.rows[0].user_id !== req.userId) return res.status(403).json({ error: 'Access denied' });
    res.json({ invoice: result.rows[0] });
  } catch (err) {
    console.error('Get invoice error:', err);
    res.status(500).json({ error: 'Failed to fetch invoice' });
  }
});

router.post('/:id/proof', authMiddleware, validateSubmitProof, async (req, res) => {
  try {
    const { payment_note = '', payment_proof_url } = req.body;
    const owner = await pool.query(
      'SELECT i.id FROM invoices i JOIN orders o ON i.order_id = o.id WHERE i.id = $1 AND o.user_id = $2',
      [req.params.id, req.userId],
    );
    if (!owner.rows[0]) return res.status(404).json({ error: 'Invoice not found' });
    const result = await pool.query(
      `UPDATE invoices SET status = 'pending_verification', payment_proof_url = $1, payment_note = $2
       WHERE id = $3 AND status IN ('unpaid', 'rejected') RETURNING *`,
      [payment_proof_url, payment_note, req.params.id],
    );
    if (!result.rows[0]) return res.status(409).json({ error: 'Invoice cannot receive payment proof in its current status' });
    res.json({ invoice: result.rows[0] });
  } catch (err) {
    console.error('Submit payment proof error:', err);
    res.status(500).json({ error: 'Failed to submit payment proof' });
  }
});

router.put('/:id/verify', authMiddleware, requireAdmin, validateVerifyInvoice, async (req, res) => {
  const client = await pool.connect();
  try {
    const { decision, payment_note = '' } = req.body;
    await client.query('BEGIN');
    const status = decision === 'approve' ? 'paid' : 'rejected';
    const paidAt = decision === 'approve' ? new Date() : null;
    const invoice = await client.query(
      `UPDATE invoices SET status = $1, payment_note = $2, verified_by = $3, verified_at = NOW(), paid_at = $4
       WHERE id = $5 AND status = 'pending_verification' RETURNING *`,
      [status, payment_note, req.userId, paidAt, req.params.id],
    );
    if (!invoice.rows[0]) {
      await client.query('ROLLBACK');
      const current = await client.query('SELECT status FROM invoices WHERE id = $1', [req.params.id]);
      if (!current.rows[0]) return res.status(404).json({ error: 'Invoice tidak ditemukan' });
      return res.status(409).json({
        error: `Invoice tidak dapat diverifikasi karena statusnya ${current.rows[0].status}`,
      });
    }
    if (decision === 'approve') {
      await client.query(`UPDATE orders SET status = 'processing', updated_at = NOW() WHERE id = $1`, [invoice.rows[0].order_id]);
    }
    await client.query('COMMIT');

    // Persist any staged slicing artifacts into the database now that the
    // order is paid. This happens after COMMIT so a failure here never
    // rolls back the payment verification itself.
    if (decision === 'approve') {
      const { rows: sliceOrders } = await pool.query(
        `SELECT id, user_id, slice_job_id FROM orders
         WHERE slice_job_id IS NOT NULL
           AND id = $1`,
        [invoice.rows[0].order_id],
      );
      await Promise.allSettled(
        sliceOrders.map((order) =>
          persistSliceJob(order.slice_job_id, order.user_id, order.id),
        ),
      );
    }

    res.json({ invoice: invoice.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Verify invoice error:', {
      message: err.message,
      code: err.code,
      detail: err.detail,
      constraint: err.constraint,
      table: err.table,
    });
    res.status(500).json({
      error: 'Failed to verify payment',
      details: process.env.NODE_ENV === 'production' ? undefined : err.message,
    });
  } finally {
    client.release();
  }
});

module.exports = router;
