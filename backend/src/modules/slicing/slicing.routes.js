const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Joi = require('joi');
const { authMiddleware } = require('../auth/auth.routes');
const { sliceModel } = require('../../services/slicerService');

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
      originalFilename: req.file.originalname,
      inputMimeType: req.file.mimetype,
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
      estimatedTime: result.printTimeMinutes, // backwards-compatible minutes field
      estimatedTimeSeconds: result.printTimeSeconds,
      estimatedTimeMinutes: result.printTimeMinutes,
      estimatedTimeFormatted: result.printTimeFormatted,
      filamentUsed: result.weightGram,
      layerCount: result.layerCount || 0,
       fileUrl: result.fileUrl,
       jobId: result.jobId,
    });
  } catch (err) {
    console.error('Slice error:', err);
    res.status(500).json({ error: err.message || 'Slicing failed' });
  }
});

// Slice job admin listing/download/delete live in sliceFiles.routes (/api/v1/slices).

module.exports = router;
