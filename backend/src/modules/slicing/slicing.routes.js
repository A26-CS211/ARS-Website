const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authMiddleware } = require('../auth/auth.routes');
const { sliceModel } = require('../../services/slicerService');

const router = express.Router();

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

// POST /api/slice
router.post('/slice', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { material, preset, infill, pattern, color } = req.body;

    if (!material || !preset || !infill || !pattern) {
      return res.status(400).json({ error: 'Missing required parameters' });
    }

    const result = await sliceModel({
      modelPath: req.file.path,
      originalFilename: req.file.originalname,
      inputMimeType: req.file.mimetype,
      material,
      preset,
      infillDensity: parseInt(infill, 10),
      infillPattern: pattern,
      color: color || 'Black',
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

module.exports = router;
