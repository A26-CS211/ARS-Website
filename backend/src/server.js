const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");
const authRoutes = require("./modules/auth/auth.routes");
const slicingRoutes = require("./modules/slicing/slicing.routes");
const sliceFilesRoutes = require("./modules/slicing/sliceFiles.routes");
const orderRoutes = require("./modules/orders/orders.routes");
const invoiceRoutes = require("./modules/invoices/invoices.routes");
const ticketRoutes = require("./modules/tickets/tickets.routes");
const catalogRoutes = require("./modules/catalog/catalog.routes");
const cartRoutes = require("./modules/cart/cart.routes");
const addressRoutes = require("./modules/addresses/addresses.routes");
const checkoutRoutes = require("./modules/checkout/checkout.routes");
const initDB = require("./config/init");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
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
// Routes
app.use("/auth", authRoutes);
app.use("/api", slicingRoutes);
app.use("/api/slices", sliceFilesRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/catalog", catalogRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/checkout", checkoutRoutes);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Start server
app.listen(PORT, async () => {
  await initDB();
  console.log(`Server running on http://localhost:${PORT}`);
});
