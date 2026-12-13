const express = require('express');
const { authMiddleware, requireAdmin } = require('../auth/auth.routes');
const pool = require('../../config/db');

const router = express.Router();

router.get('/admin', authMiddleware, requireAdmin, async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.id, s.user_id, u.email, u.full_name,
              s.original_filename, s.input_mime_type,
              s.output_filename, s.output_mime_type,
              s.material, s.preset, s.infill, s.pattern, s.color,
              s.estimated_cost, s.estimated_time_seconds,
              s.estimated_time_minutes, s.filament_used, s.layer_count,
              s.model_count, s.plate_count,
              s.created_at
       FROM slice_jobs s
       LEFT JOIN users u ON u.id = s.user_id
       ORDER BY s.created_at DESC`,
    );

    res.json({ jobs: result.rows });
  } catch (err) {
    console.error('List admin sliced files error:', err);
    res.status(500).json({ error: 'Failed to list sliced files' });
  }
});

router.get('/admin/:jobId/file', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT output_filename, output_mime_type, output_file
       FROM slice_jobs
       WHERE id = $1`,
      [req.params.jobId],
    );

    const job = result.rows[0];
    if (!job) return res.status(404).json({ error: 'Sliced file not found' });

    res.setHeader('Content-Type', job.output_mime_type || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${job.output_filename}"`);
    return res.send(job.output_file);
  } catch (err) {
    console.error('Admin download sliced file error:', err);
    return res.status(500).json({ error: 'Failed to download sliced file' });
  }
});

router.delete('/admin/:jobId', authMiddleware, requireAdmin, async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM slice_jobs WHERE id = $1 RETURNING id',
      [req.params.jobId],
    );

    if (!result.rows[0]) return res.status(404).json({ error: 'Sliced file not found' });

    return res.json({ success: true, id: result.rows[0].id });
  } catch (err) {
    console.error('Delete sliced file error:', err);
    return res.status(500).json({ error: 'Failed to delete sliced file' });
  }
});

router.get('/:jobId/file', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.output_filename, s.output_mime_type, s.output_file,
              o.status AS order_status
       FROM slice_jobs s
       LEFT JOIN orders o ON o.id = s.order_id
       WHERE s.id = $1 AND s.user_id = $2`,
      [req.params.jobId, req.userId],
    );

    const job = result.rows[0];
    if (!job) return res.status(404).json({ error: 'Sliced file not found' });

    if (job.order_status !== 'paid' && job.order_status !== 'processing' &&
        job.order_status !== 'production' && job.order_status !== 'qc' &&
        job.order_status !== 'completed') {
      return res.status(402).json({ error: 'Selesaikan pembayaran terlebih dahulu untuk mengunduh file slicing' });
    }

    res.setHeader('Content-Type', job.output_mime_type || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${job.output_filename}"`);
    return res.send(job.output_file);
  } catch (err) {
    console.error('Download sliced file error:', err);
    res.status(500).json({ error: 'Failed to download sliced file' });
  }
});

module.exports = router;
