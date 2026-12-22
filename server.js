const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "change-this-admin-token";
const DATA_DIR = path.join(__dirname, "data");
const PAYMENTS_FILE = path.join(DATA_DIR, "payments.json");

fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(PAYMENTS_FILE)) fs.writeFileSync(PAYMENTS_FILE, "[]");

app.use(express.json({ limit: "50kb" }));
app.use(express.static(path.join(__dirname, "public")));

function readPayments() {
  try { return JSON.parse(fs.readFileSync(PAYMENTS_FILE, "utf8")); }
  catch { return []; }
}
function writePayments(items) {
  fs.writeFileSync(PAYMENTS_FILE, JSON.stringify(items, null, 2));
}

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "TruthScan AI" }));

app.post("/api/payments/submit", (req, res) => {
  const { customerName, customerPhone, network, transactionRef } = req.body || {};
  const clean = value => String(value || "").trim();
  const name = clean(customerName);
  const phone = clean(customerPhone);
  const ref = clean(transactionRef).toUpperCase();
  const net = clean(network).toLowerCase();

  if (!name || !phone || !ref || !["mtn", "airtel"].includes(net)) {
    return res.status(400).json({ error: "Please complete all fields and choose MTN or Airtel." });
  }
  if (name.length > 80 || phone.length > 24 || ref.length > 40) {
    return res.status(400).json({ error: "One or more fields are too long." });
  }

  const payments = readPayments();
  if (payments.some(p => p.transactionRef === ref)) {
    return res.status(409).json({ error: "That transaction reference has already been submitted." });
  }

  const item = {
    id: crypto.randomUUID(),
    customerName: name,
    customerPhone: phone,
    network: net,
    transactionRef: ref,
    amountUGX: 10000,
    status: "pending",
    submittedAt: new Date().toISOString()
  };
  payments.push(item);
  writePayments(payments);
  res.status(201).json({
    message: "Payment details received. Premium remains pending until the payment is checked and approved.",
    paymentId: item.id,
    status: item.status
  });
});

// Protect these admin routes with a long, private ADMIN_TOKEN set in the hosting environment.
function requireAdmin(req, res, next) {
  const token = req.get("x-admin-token");
  if (!token || token !== ADMIN_TOKEN) return res.status(401).json({ error: "Unauthorized" });
  next();
}
app.get("/api/admin/payments", requireAdmin, (_req, res) => {
  res.json(readPayments().sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)));
});
app.post("/api/admin/payments/:id/approve", requireAdmin, (req, res) => {
  const payments = readPayments();
  const item = payments.find(p => p.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Payment not found." });
  item.status = "approved";
  item.approvedAt = new Date().toISOString();
  writePayments(payments);
  res.json({ message: "Payment marked approved.", payment: item });
});
app.post("/api/admin/payments/:id/reject", requireAdmin, (req, res) => {
  const payments = readPayments();
  const item = payments.find(p => p.id === req.params.id);
  if (!item) return res.status(404).json({ error: "Payment not found." });
  item.status = "rejected";
  item.rejectedAt = new Date().toISOString();
  writePayments(payments);
  res.json({ message: "Payment marked rejected.", payment: item });
});

app.listen(PORT, () => console.log(`TruthScan AI running on port ${PORT}`));
