
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import "dotenv/config";
import dns from "node:dns";
import { connectDB } from "./config/db.js";
import { UPLOADS_DIR } from "./config/uploads.js";
import authRouter from "./routes/authRouter.js";
import invoiceRouter from "./routes/invoiceRouter.js";
import businessProfileRouter from "./routes/businessProfileRouter.js";
import aiInvoiceRouter from "./routes/aiInvoiceRouter.js";

// DNS FIX (local only: hosting servers often block outside DNS servers)
if (process.env.NODE_ENV !== "production") {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

const app = express();
const port = process.env.PORT || 4000;

// Must be identical to the "Application URL" path in cPanel.
const BASE_PATH = "/backend";
const allowedOrigins = [
  "http://localhost:5173",
  "https://muzammil-ansari.run.place",
];

// cPanel passes "/backend/api/..." to the app; the routes below start at "/api".
app.use((req, res, next) => {
  if (req.url === BASE_PATH || req.url.startsWith(`${BASE_PATH}/`)) {
    req.url = req.url.slice(BASE_PATH.length) || "/";
  }
  next();
});

// MIDDLEWARE
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// DB
connectDB();

// ROUTES
app.use("/uploads", express.static(UPLOADS_DIR));

app.use("/api/auth", authRouter);
app.use("/api/invoices", invoiceRouter);
app.use("/api/businessProfile", businessProfileRouter);
app.use("/api/ai", aiInvoiceRouter);

app.get("/", (req, res) => {
  res.send("API WORKING");
});

app.get("/health", (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  res.status(connected ? 200 : 503).json({ api: "ok", db: connected ? "connected" : "not connected" });
});

app.listen(port, () => {
  console.log(`Server Started on http://localhost:${port}`);
});
