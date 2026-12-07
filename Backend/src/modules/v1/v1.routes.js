const express = require('express');
const Joi = require('joi');
const authRoutes = require('../auth/auth.routes');
const slicingRoutes = require('../slicing/slicing.routes');
const sliceFilesRoutes = require('../slicing/sliceFiles.routes');
const orderRoutes = require('../orders/orders.routes');
const invoiceRoutes = require('../invoices/invoices.routes');
const ticketRoutes = require('../tickets/tickets.routes');
const catalogRoutes = require('../catalog/catalog.routes');
const cartRoutes = require('../cart/cart.routes');
const addressRoutes = require('../addresses/addresses.routes');
const checkoutRoutes = require('../checkout/checkout.routes');

const router = express.Router();

// Validation middleware factory
const validate = (schema, property = 'body') => (req, res, next) => {
  const { error } = schema.validate(req[property], { abortEarly: false });
  if (error) {
    const details = error.details.map(d => d.message).join(', ');
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  next();
};

// Validation schemas
const schemas = {
  // Auth schemas
  verifyIdToken: Joi.object({
    idToken: Joi.string().required(),
    mode: Joi.string().valid('login', 'register').default('login'),
    fullName: Joi.string().trim().max(100).optional()
  }),

  updateRole: Joi.object({
    role: Joi.string().valid('user', 'admin', 'superadmin').required()
  }),

  updateStatus: Joi.object({
    status: Joi.string().valid('active', 'disabled').required()
  }),

  // Slicing schemas
  sliceModel: Joi.object({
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
  }),

  // Cart schemas
  addToCart: Joi.object({
    item_type: Joi.string().valid('3d_printing', 'onsite_service').required(),
    item_name: Joi.string().max(255).required(),
    price: Joi.number().min(0).required(),
    quantity: Joi.number().integer().min(1).default(1),
    metadata: Joi.object().optional()
  }),

  updateCart: Joi.object({
    quantity: Joi.number().integer().min(1).required()
  }),

  // Address schemas
  createAddress: Joi.object({
    label: Joi.string().valid('Rumah', 'Kantor', 'Lainnya').required(),
    full_name: Joi.string().max(100).required(),
    phone: Joi.string().pattern(/^[0-9+\-()\s]{8,20}$/).required(),
    address_line1: Joi.string().max(255).required(),
    address_line2: Joi.string().max(255).allow('').optional(),
    city: Joi.string().max(100).required(),
    province: Joi.string().max(100).required(),
    postal_code: Joi.string().pattern(/^\d{5}$/).required(),
    is_default: Joi.boolean().default(false)
  }),

  updateAddress: Joi.object({
    label: Joi.string().valid('Rumah', 'Kantor', 'Lainnya').optional(),
    full_name: Joi.string().max(100).optional(),
    phone: Joi.string().pattern(/^[0-9+\-()\s]{8,20}$/).optional(),
    address_line1: Joi.string().max(255).optional(),
    address_line2: Joi.string().max(255).allow('').optional(),
    city: Joi.string().max(100).optional(),
    province: Joi.string().max(100).optional(),
    postal_code: Joi.string().pattern(/^\d{5}$/).optional(),
    is_default: Joi.boolean().optional()
  }).min(1),

  // Checkout schemas
  checkout: Joi.object({
    address_id: Joi.number().integer().required(),
    payment_method: Joi.string().valid('bank_transfer', 'qris').required(),
    notes: Joi.string().max(500).allow('').optional()
  }),

  // Ticket schemas
  createTicket: Joi.object({
    subject: Joi.string().max(255).required(),
    description: Joi.string().max(5000).required(),
    priority: Joi.string().valid('low', 'normal', 'high', 'urgent').default('normal')
  }),

  // Order schemas
  getOrders: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    status: Joi.string().optional()
  }),

  // Invoice schemas
  getInvoices: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    status: Joi.string().optional()
  })
};

// Mount routes with validation where applicable
// Auth routes - /api/v1/auth/*
router.use('/auth', authRoutes);

// Slicing routes - /api/v1/slice
router.use('/slice', slicingRoutes);

// Slice files routes - /api/v1/slices
router.use('/slices', sliceFilesRoutes);

// Orders routes - /api/v1/orders
router.use('/orders', orderRoutes);

// Invoices routes - /api/v1/invoices
router.use('/invoices', invoiceRoutes);

// Tickets routes - /api/v1/tickets
router.use('/tickets', ticketRoutes);

// Catalog routes - /api/v1/catalog
router.use('/catalog', catalogRoutes);

// Cart routes - /api/v1/cart
router.use('/cart', cartRoutes);

// Addresses routes - /api/v1/addresses
router.use('/addresses', addressRoutes);

// Checkout routes - /api/v1/checkout
router.use('/checkout', checkoutRoutes);

module.exports = router;
module.exports.schemas = schemas;
module.exports.validate = validate;