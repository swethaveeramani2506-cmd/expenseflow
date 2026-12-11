import { Router } from "express";
import { db } from "../../db.js";

const router = Router();

router.get("/summary", (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);

  const totals = db
    .prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS totalIncome,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS totalExpense,
         COALESCE(SUM(CASE WHEN type = 'income' THEN 1 ELSE 0 END), 0) AS incomeCount,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN 1 ELSE 0 END), 0) AS expenseCount,
         COALESCE(SUM(CASE WHEN type = 'expense' AND date = ? THEN amount ELSE 0 END), 0) AS todaySpending
       FROM transactions`
    )
    .get(today);

  const savings = db
    .prepare("SELECT goal_name AS goalName, target, saved FROM savings WHERE id = 1")
    .get();
  const settings = db
    .prepare("SELECT currency, daily_budget AS dailyBudget FROM settings WHERE id = 1")
    .get();

  const progressPct =
    savings.target > 0 ? Math.min(100, Math.round((savings.saved / savings.target) * 100)) : 0;

  res.json({
    totalIncome: Math.round(totals.totalIncome * 100) / 100,
    totalExpense: Math.round(totals.totalExpense * 100) / 100,
    availableBalance: Math.round((totals.totalIncome - totals.totalExpense) * 100) / 100,
    incomeCount: totals.incomeCount,
    expenseCount: totals.expenseCount,
    todaySpending: Math.round(totals.todaySpending * 100) / 100,
    savings: { ...savings, progressPct },
    settings,
  });
});

router.get("/reports/monthly", (req, res) => {
  const rawMonth = typeof req.query.month === "string" ? req.query.month.trim() : "";
  const month = /^\d{4}-\d{2}$/.test(rawMonth)
    ? rawMonth
    : new Date().toISOString().slice(0, 7);

  const totals = db
    .prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS totalIncome,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS totalExpense
       FROM transactions
       WHERE substr(date, 1, 7) = ?`
    )
    .get(month);

  const byCategory = db
    .prepare(
      `SELECT type, category, ROUND(SUM(amount), 2) AS total, COUNT(*) AS count
       FROM transactions
       WHERE substr(date, 1, 7) = ?
       GROUP BY type, category
       ORDER BY total DESC`
    )
    .all(month);

  res.json({
    month,
    totalIncome: Math.round(totals.totalIncome * 100) / 100,
    totalExpense: Math.round(totals.totalExpense * 100) / 100,
    netBalance: Math.round((totals.totalIncome - totals.totalExpense) * 100) / 100,
    byCategory,
  });
});

export default router;
