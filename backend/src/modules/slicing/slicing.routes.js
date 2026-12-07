const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Joi = require('joi');
const { authMiddleware } = require('../auth/auth.routes');
const { sliceModel } = require('../../services/slicerService');
const pool = require('../../config/db');

const router = express.Router();

// Validation schema for slice request body
const sliceBodySchema = Joi.object({
  material: Joi.string().valid('PLA Plus', 'PETG').required(),
  preset: Joi.string().valid(
    '0.08mm High Quality',
    '0.12mm High Quality',
    '0.16mm Standard',
    '0.16mm High Quality',
    '0.20mm Standard @BBL P2S',
    '0.20mm High Quality',
    '0.24mm Standard'
  ).required(),
  infill: Joi.number().min(15).max(100).required(),
  pattern: Joi.string().valid('Gyroid', 'Honeycomb', 'Cubic', 'Grid').required(),
  color: Joi.string().required()
});

const validateSliceBody = (req, res, next) => {
  const { error } = sliceBodySchema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map(d => d.message).join(', ');
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  next();
};

// Ensure directories exist
const uploadsDir = path.join(__dirname, '../../../temp/uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

// Multer config - save with extension preserved
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}${ext}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: (req, file, cb) => {
    const allowedExts = ['.stl', '.3mf'];
    const ext = path.extname(file.originalname).toLowerCase();

    if (allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only .STL and .3MF files allowed'));
    }
  },
});

// POST /api/v1/slice
router.post('/', authMiddleware, upload.single('file'), validateSliceBody, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { material, preset, infill, pattern, color } = req.body;

    const result = await sliceModel({
      modelPath: req.file.path,
      material,
      preset,
      infillDensity: parseInt(infill, 10),
      infillPattern: pattern,
      color: color || 'Black',
      userId: req.userId,
    });

    res.json({
      success: true,
      estimatedCost: result.finalPrice,
      estimatedTime: result.printTimeMinutes,
      estimatedTimeSeconds: result.printTimeSeconds,
      estimatedTimeMinutes: result.printTimeMinutes,
      estimatedTimeFormatted: result.printTimeFormatted,
      filamentUsed: result.weightGram,
      layerCount: result.layerCount || 0,
      fileUrl: result.fileUrl
    });
  } catch (err) {
    console.error('Slice error:', err);
    res.status(500).json({ error: err.message || 'Slicing failed' });
  }
});

// GET /api/v1/slice/admin - List all slice jobs (admin only)
router.get('/admin', authMiddleware, async (req, res) => {
  try {
    const userCheck = await pool.query('SELECT role FROM users WHERE id = $1', [req.userId]);
    if (!userCheck.rows[0] || !['admin', 'superadmin'].includes(userCheck.rows[0].role)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const result = await pool.query(`
      SELECT sj.*, u.email, u.full_name
      FROM slice_jobs sj
      JOIN users u ON sj.user_id = u.id
      ORDER BY sj.created_at DESC
    `);

    res.json({ jobs: result.rows });
  } catch (err) {
    console.error('List slice jobs error:', err);
    res.status(500).json({ error: 'Failed to fetch slice jobs' });
  }
});

// DELETE /api/v1/slice/admin/:id - Delete slice job (admin only)
router.delete('/admin/:id', authMiddleware, async (req, res) => {
  try {
    const userCheck = await pool.query('SELECT role FROM users WHERE id = $1', [req.userId]);
    if (!userCheck.rows[0] || !['admin', 'superadmin'].includes(userCheck.rows[0].role)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const job = await pool.query('SELECT * FROM slice_jobs WHERE id = $1', [req.params.id]);
    if (!job.rows[0]) {
      return res.status(404).json({ error: 'Slice job not found' });
    }

    // Delete file
    const fs = require('fs');
    const path = require('path');
    const filePath = path.join(__dirname, '../../..', job.rows[0].file_url);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from DB
    await pool.query('DELETE FROM slice_jobs WHERE id = $1', [req.params.id]);

    res.json({ success: true });
  } catch (err) {
    console.error('Delete slice job error:', err);
    res.status(500).json({ error: 'Failed to delete slice job' });
  }
});

module.exports = router;
