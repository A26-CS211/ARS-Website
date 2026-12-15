const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Joi = require('joi');
const { authMiddleware } = require('../auth/auth.routes');
const { sliceModel } = require('../../services/slicerService');
const { normalizeUploads, describeUploadError, MAX_MODELS } = require('./uploadFiles');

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

// Multer writes every upload to disk before validation runs, so an invalid
// request has to clean up after itself or the temp folder grows forever.
const removeUploadedFiles = (req) => {
  const files = [
    ...((req.files && req.files.files) || []),
    ...((req.files && req.files.file) || []),
    ...(req.file ? [req.file] : []),
  ];
  files.forEach((file) => {
    fs.promises.unlink(file.path).catch(() => {});
  });
};

const validateSliceBody = (req, res, next) => {
  const { error } = sliceBodySchema.validate(req.body, { abortEarly: false });
  if (error) {
    removeUploadedFiles(req);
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

// Multer aborts the request before the route handler runs, so an eleventh
// model (or a rejected file type) would otherwise surface as Express's HTML
// 500 page. Translate those into the same JSON errors the handler returns.
const receiveUploads = (req, res, next) => {
  const fields = upload.fields([
    { name: 'files', maxCount: MAX_MODELS },
    { name: 'file', maxCount: 1 },
  ]);

  fields(req, res, (err) => {
    if (!err) return next();

    const described = describeUploadError(err);
    if (!described) return next(err);

    removeUploadedFiles(req);
    return res.status(described.status).json({ error: described.message });
  });
};

// POST /api/v1/slice
// `files` carries the model set; `file` stays accepted for older clients.
router.post(
  '/',
  authMiddleware,
  receiveUploads,
  validateSliceBody,
  async (req, res) => {
    try {
      const files = normalizeUploads(req.files);

      const { material, preset, infill, pattern, color } = req.body;

      const result = await sliceModel({
        models: files.map((file) => ({
          path: file.path,
          originalFilename: file.originalname,
          mimeType: file.mimetype,
        })),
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
        modelCount: result.modelCount,
        plateCount: result.plateCount,
        fileUrl: result.fileUrl,
        jobId: result.jobId,
      });
    } catch (err) {
      console.error('Slice error:', err);
      removeUploadedFiles(req);
      res.status(err.status || 500).json({ error: err.message || 'Slicing failed' });
    }
  }
);

// Slice job admin listing/download/delete live in sliceFiles.routes (/api/v1/slices).

module.exports = router;
