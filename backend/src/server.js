import crypto from "node:crypto";
import "dotenv/config";
import cors from "cors";
import express from "express";
import { db, dbPath } from "./db.js";
import reportsRouter from "./routes/reports.js";
import savingsRouter from "./routes/savings.js";
import settingsRouter from "./routes/settings.js";
import transactionsRouter from "./routes/transactions.js";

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
      "/api/summary",
      "/api/reports/monthly",
      "/api/transactions",
      "/api/savings",
      "/api/settings",
      "/api/state",
    ],
  });
});

app.get("/api/health", (_req, res) => {
  db.prepare("SELECT 1").get();
  res.json({ status: "ok", service: "expenseflow-backend", database: "sqlite" });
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
