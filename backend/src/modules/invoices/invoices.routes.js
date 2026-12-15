const express = require('express');
const Joi = require('joi');
const multer = require('multer');
const path = require('path');
const { authMiddleware, requireAdmin } = require('../auth/auth.routes');
const pool = require('../../config/db');
const { persistSliceJob } = require('../../services/slicerService');

const router = express.Router();

const PAYMENT_PROOF_MAX_BYTES = 5 * 1024 * 1024;
const PAYMENT_PROOF_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

// Payment proof bytes live in `invoices.payment_proof_data`, so they stay in
// memory only for the duration of the request.
const uploadPaymentProof = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: PAYMENT_PROOF_MAX_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (PAYMENT_PROOF_MIME_TYPES.includes(file.mimetype)) return cb(null, true);
    return cb(new Error('Bukti pembayaran harus berupa gambar JPG/PNG/WEBP atau PDF'));
  },
}).single('proof');

const receivePaymentProof = (req, res, next) => {
  uploadPaymentProof(req, res, (err) => {
    if (!err) return next();
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? 'Ukuran bukti pembayaran maksimal 5 MB'
      : err.message;
    return res.status(400).json({ error: `Validation failed: ${message}` });
  });
};

// Validation schemas
const submitProofSchema = Joi.object({
  payment_note: Joi.string().max(255).allow('').optional(),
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
  if (!req.file) {
    return res.status(400).json({ error: 'Validation failed: bukti pembayaran wajib diunggah' });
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

const INVOICE_FIELDS = [
  'id', 'order_id', 'invoice_number', 'amount', 'status', 'due_date', 'paid_at',
  'payment_proof_url', 'payment_proof_filename', 'payment_proof_mime_type',
  'payment_proof_size', 'payment_note', 'verified_by', 'verified_at', 'created_at',
];

// `payment_proof_data` is deliberately excluded: these lists must stay small.
const INVOICE_RETURNING = INVOICE_FIELDS.join(', ');
const INVOICE_COLUMNS = INVOICE_FIELDS.map((field) => `i.${field}`).join(', ');

const invoiceQuery = `
  SELECT ${INVOICE_COLUMNS}, o.order_number, o.item_name, o.user_id, u.email, u.full_name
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

const sendPaymentProof = (res, row) => {
  if (!row || !row.payment_proof_data) {
    return res.status(404).json({ error: 'Bukti pembayaran tidak ditemukan' });
  }
  const filename = row.payment_proof_filename || 'payment-proof';
  res.setHeader('Content-Type', row.payment_proof_mime_type || 'application/octet-stream');
  res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodeURIComponent(filename)}`);
  res.setHeader('Cache-Control', 'private, no-store');
  return res.send(row.payment_proof_data);
};

router.get('/admin/:id/proof', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT payment_proof_filename, payment_proof_mime_type, payment_proof_data
       FROM invoices WHERE id = $1`,
      [req.params.id],
    );
    return sendPaymentProof(res, result.rows[0]);
  } catch (err) {
    console.error('Admin download payment proof error:', err);
    return res.status(500).json({ error: 'Failed to load payment proof' });
  }
});

router.get('/:id/proof', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT i.payment_proof_filename, i.payment_proof_mime_type, i.payment_proof_data
       FROM invoices i
       JOIN orders o ON i.order_id = o.id
       WHERE i.id = $1 AND o.user_id = $2`,
      [req.params.id, req.userId],
    );
    return sendPaymentProof(res, result.rows[0]);
  } catch (err) {
    console.error('Download payment proof error:', err);
    return res.status(500).json({ error: 'Failed to load payment proof' });
  }
});

router.post('/:id/proof', authMiddleware, receivePaymentProof, validateSubmitProof, async (req, res) => {
  try {
    const { payment_note = '' } = req.body;
    const filename = path.basename(req.file.originalname).slice(0, 255);
    const owner = await pool.query(
      'SELECT i.id FROM invoices i JOIN orders o ON i.order_id = o.id WHERE i.id = $1 AND o.user_id = $2',
      [req.params.id, req.userId],
    );
    if (!owner.rows[0]) return res.status(404).json({ error: 'Invoice not found' });
    const result = await pool.query(
      `UPDATE invoices
       SET status = 'pending_verification', payment_note = $1,
           payment_proof_filename = $2, payment_proof_mime_type = $3,
           payment_proof_size = $4, payment_proof_data = $5, payment_proof_url = NULL
       WHERE id = $6 AND status IN ('unpaid', 'rejected')
       RETURNING ${INVOICE_RETURNING}`,
      [
        payment_note,
        filename,
        req.file.mimetype,
        req.file.size,
        req.file.buffer,
        req.params.id,
      ],
    );
    if (!result.rows[0]) return res.status(409).json({ error: 'Invoice cannot receive payment proof in its current status' });
    res.json({ invoice: result.rows[0] });
  } catch (err) {
    console.error('Submit payment proof error:', err);
    res.status(500).json({ error: 'Failed to submit payment proof' });
  }
});

router.post('/:id/cancel', authMiddleware, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const current = await client.query(
      `SELECT i.id, i.order_id, i.status, o.status AS order_status
       FROM invoices i JOIN orders o ON i.order_id = o.id
       WHERE i.id = $1 AND o.user_id = $2 FOR UPDATE OF i, o`,
      [req.params.id, req.userId],
    );
    if (!current.rows[0]) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Invoice not found' });
    }
    const { status, order_status: orderStatus } = current.rows[0];
    if (!['unpaid', 'rejected'].includes(status) || orderStatus !== 'pending') {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Order cannot be cancelled in its current status' });
    }
    const invoice = await client.query(
      `UPDATE invoices SET status = 'cancelled', payment_proof_data = NULL,
         payment_proof_filename = NULL, payment_proof_mime_type = NULL,
         payment_proof_size = NULL, payment_proof_url = NULL
       WHERE id = $1 RETURNING ${INVOICE_RETURNING}`,
      [req.params.id],
    );
    const order = await client.query(
      `UPDATE orders SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1 RETURNING id, order_number, status`,
      [current.rows[0].order_id],
    );
    await client.query('COMMIT');
    return res.json({ invoice: invoice.rows[0], order: order.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Cancel invoice error:', err);
    return res.status(500).json({ error: 'Failed to cancel order' });
  } finally {
    client.release();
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
       WHERE id = $5 AND status = 'pending_verification' RETURNING id, order_id, status`,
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
