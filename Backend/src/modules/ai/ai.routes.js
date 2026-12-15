const express = require("express");
const Joi = require("joi");

const router = express.Router();

const AI_BASE_URL = () => process.env.AI_BASE_URL || "http://localhost:8000";

const schemas = {
  recommend3d: Joi.object({
    query: Joi.string().trim().min(2).max(500).required(),
    top_k: Joi.number().integer().min(1).max(20).default(5),
    material: Joi.string().trim().max(50).allow("", null).optional(),
  }),
  recommend3dTrending: Joi.object({
    top_k: Joi.number().integer().min(1).max(20).default(8),
  }),
  recommendServer: Joi.object({
    use_case: Joi.string().trim().min(2).max(500).required(),
    budget_idr: Joi.number().positive().allow(null).optional(),
    notes: Joi.string().max(2000).allow("", null).optional(),
  }),
  chat: Joi.object({
    message: Joi.string().trim().min(1).max(1000).required(),
    history: Joi.array()
      .items(
        Joi.object({
          role: Joi.string().valid("user", "assistant").required(),
          content: Joi.string().trim().min(1).max(4000).required(),
        }),
      )
      .max(20)
      .default([]),
  }),
};

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map((d) => d.message).join(", ");
    return res.status(400).json({ error: `Validation failed: ${details}` });
  }
  req.body = value;
  next();
};

async function forward(res, path, payload, method = "POST") {
  let upstream;
  try {
    const options = {
      method,
      headers: { "Content-Type": "application/json" },
    };
    if (method === "POST") {
      options.body = JSON.stringify(payload);
    }
    upstream = await fetch(`${AI_BASE_URL()}${path}`, options);
  } catch (err) {
    console.error(`AI service unreachable (${path}):`, err.message);
    return res.status(503).json({ error: "AI service unavailable" });
  }

  const body = await upstream.json().catch(() => ({}));
  if (!upstream.ok) {
    return res
      .status(upstream.status)
      .json({ error: body.detail || "AI service error" });
  }
  res.json({ status: "success", data: body });
}

router.post("/recommend/3d", validate(schemas.recommend3d), (req, res) =>
  forward(res, "/api/recommend/3d", req.body, "POST"),
);

router.get("/recommend/3d/trending", (req, res) => {
  const top_k = Number(req.query.top_k ?? 8);
  if (!Number.isInteger(top_k) || top_k < 1 || top_k > 20) {
    return res.status(400).json({ error: "top_k must be an integer between 1 and 20" });
  }
  return forward(res, `/api/recommend/3d/trending?top_k=${top_k}`, null, "GET");
});

router.post(
  "/recommend/server",
  validate(schemas.recommendServer),
  (req, res) => forward(res, "/api/recommend/server", req.body, "POST"),
);

router.post("/chat", validate(schemas.chat), (req, res) =>
  forward(res, "/api/chat", req.body, "POST"),
);

module.exports = router;
module.exports.schemas = schemas;
