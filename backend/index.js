import crypto from "node:crypto";
import "dotenv/config";
import cors from "cors";
import express from "express";
import { db, dbPath } from "./db.js";
import reportsRouter from "./src/routes/reports.js";
import savingsRouter from "./src/routes/savings.js";
import settingsRouter from "./src/routes/settings.js";
import transactionsRouter from "./src/routes/transactions.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    status: "ok",
    service: "expenseflow-backend",
    endpoints: [
      "/api/health",
      "/api/items",
      "/api/transactions",
      "/api/savings",
      "/api/settings",
      "/api/summary",
      "/api/reports/monthly",
      "/api/state",
    ],
  });
});

app.get("/api/health", (_req, res) => {
  db.prepare("SELECT 1").get();
  res.json({ status: "ok" });
});

app.get("/api/items", (_req, res) => {
  const rows = db
    .prepare(
      "SELECT id, title, type, category, amount, date, created_at FROM items ORDER BY created_at DESC, id DESC"
    )
    .all();
  res.json(rows);
});

app.post("/api/items", (req, res) => {
  const { title, type = "expense", category = "General", amount = 0, date } = req.body ?? {};

  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "title is required" });
  }
  if (type !== "income" && type !== "expense") {
    return res.status(400).json({ error: "type must be 'income' or 'expense'" });
  }
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount < 0) {
    return res.status(400).json({ error: "amount must be a non-negative number" });
  }

  const cleanTitle = title.trim();
  const cleanCategory =
    typeof category === "string" && category.trim() ? category.trim() : "General";
  const cleanAmount = Math.round(numericAmount * 100) / 100;
  const cleanDate =
    typeof date === "string" && date.trim()
      ? date.trim()
      : new Date().toISOString().slice(0, 10);

  const info = db
    .prepare("INSERT INTO items (title, type, category, amount, date) VALUES (?, ?, ?, ?, ?)")
    .run(cleanTitle, type, cleanCategory, cleanAmount, cleanDate);

  const created = db
    .prepare("SELECT id, title, type, category, amount, date, created_at FROM items WHERE id = ?")
    .get(info.lastInsertRowid);

  return res.status(201).json(created);
});

app.delete("/api/items/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid item id" });
  }

  const result = db.prepare("DELETE FROM items WHERE id = ?").run(id);
  if (result.changes === 0) {
    return res.status(404).json({ error: "Item not found" });
  }
  return res.json({ deleted: true, id });
});

app.put("/api/state", (req, res) => {
  const { currency, dailyBudget, transactions, savings } = req.body ?? {};
  const list = Array.isArray(transactions) ? transactions : [];

  const replaceAll = db.transaction(() => {
    db.prepare("DELETE FROM transactions").run();
    const insertTx = db.prepare(
      "INSERT INTO transactions (id, type, category, amount, date, note) VALUES (?, ?, ?, ?, ?, ?)"
    );
    for (const tx of list) {
      if (!tx || (tx.type !== "income" && tx.type !== "expense")) continue;
      insertTx.run(
        String(tx.id || crypto.randomUUID()),
        tx.type,
        String(tx.category || "Other"),
        Math.max(0, Math.round((Number(tx.amount) || 0) * 100) / 100),
        String(tx.date || ""),
        String(tx.note || "").trim()
      );
    }

    if (savings && typeof savings === "object") {
      db.prepare("UPDATE savings SET goal_name = ?, target = ?, saved = ? WHERE id = 1").run(
        String(savings.goalName || "Emergency Fund").trim() || "Emergency Fund",
        Math.max(1, Number(savings.target) || 1000),
        Math.max(0, Math.round((Number(savings.saved) || 0) * 100) / 100)
      );
    }

    db.prepare("UPDATE settings SET currency = ?, daily_budget = ? WHERE id = 1").run(
      typeof currency === "string" && currency.trim() ? currency.trim() : "₹",
      Math.max(0, Number(dailyBudget) || 0)
    );
  });

  replaceAll();

  const updatedTransactions = db
    .prepare(
      "SELECT id, type, category, amount, date, note, created_at FROM transactions ORDER BY date DESC, created_at DESC"
    )
    .all();
  const updatedSavings = db
    .prepare("SELECT goal_name AS goalName, target, saved FROM savings WHERE id = 1")
    .get();
  const updatedSettings = db
    .prepare("SELECT currency, daily_budget AS dailyBudget FROM settings WHERE id = 1")
    .get();

  res.json({
    currency: updatedSettings.currency,
    dailyBudget: updatedSettings.dailyBudget,
    transactions: updatedTransactions,
    savings: updatedSavings,
  });
});

app.use("/api/transactions", transactionsRouter);
app.use("/api/savings", savingsRouter);
app.use("/api/settings", settingsRouter);
app.use("/api", reportsRouter);

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API route not found" });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT} (SQLite: ${dbPath})`);
});
