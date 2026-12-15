const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");
const v1Routes = require("./modules/v1/v1.routes");
const sliceFilesRoutes = require("./modules/slicing/sliceFiles.routes");
const initDB = require("./config/init");

const app = express();
const PORT = 5000;

// Middleware
app.use(
  cors({
    origin: [
      "https://andalanrapisejahtera.com",
      "http://localhost:5173",
      "http://localhost:80",
      "http://192.168.90.151:80",
      "http://192.168.90.151",
    ],
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Firebase Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(
    JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY),
  ),
  projectId: process.env.FIREBASE_PROJECTID,
});

// Static files
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/v1", v1Routes);
app.use("/api/v1/slices", sliceFilesRoutes);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Start server
app.listen(PORT, async () => {
  await initDB();
  console.log(`Server running on http://localhost:${PORT}`);
});
