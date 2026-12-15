# AI Integration Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrasikan layanan AI Python (FastAPI) ke Express backend melalui `src/modules/ai/ai.routes.js` agar Frontpage (Product Recommender) dan Chatbot Widget (Chatbot + Server Recommender) dapat mengonsumsi API AI dengan format respon standar Express (`{ status: "success", data: ... }`).

**Architecture:** Express backend akan membuat proxy/client handler menggunakan `fetch` (native Node.js) atau `axios` ke FastAPI (`http://localhost:8000`), menjaga konsistensi format error handling (`{ error: "..." }`) dan format sukses (`{ status: "success", data: ... }`).

**Tech Stack:** Node.js, Express, Joi, Python FastAPI, Axios/Fetch.

**Spec:** Spesiﬁkasi integrasi AI (product recommender, server recommender, chatbot) dengan format API konsisten.

## Global Constraints
- Format error response Express: `{ error: "..." }`
- Format sukses response Express: `{ status: "success", data: ... }`
- Python FastAPI base URL: `http://localhost:8000` (atau env `PYTHON_AI_URL`)

## Review Focus
1. Gagal koneksi ke FastAPI (Service Unavailable).
2. Validasi payload request body menggunakan Joi di sisi Express.
3. Penanganan timeout saat memanggil LLM lewat FastAPI.
4. Konsistensi tipe data parameter rekomendasi 3D dan Server.
5. Autentikasi dan keamanan proxy route.

---

### Task 1: Buat Modul AI Routes di Express (`src/modules/ai/ai.routes.js`)

**Files:**
- Create: `src/modules/ai/ai.routes.js`
- Modify: `src/modules/v1/v1.routes.js`
- Test: `src/modules/ai/ai.test.js`

**Interfaces:**
- Consumes: Express app, Joi schemas
- Produces: Router dengan endpoint `/recommend/3d`, `/recommend/server`, `/chat`

- [ ] **Step 1: Tulis skema validasi Joi untuk request AI di `src/modules/ai/ai.routes.js`**
- [ ] **Step 2: Implementasikan proxy handler ke FastAPI (`http://localhost:8000`)**
- [ ] **Step 3: Daftarkan router AI di `src/modules/v1/v1.routes.js` dengan prefix `/ai`**
- [ ] **Step 4: Buat unit test sederhana untuk memastikan validasi dan format respon konsisten**
- [ ] **Step 5: Commit perubahan**
