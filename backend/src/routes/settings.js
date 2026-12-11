import { Router } from "express";
import { db } from "../../db.js";

const router = Router();

function getSettingsRow() {
  return db
    .prepare("SELECT currency, daily_budget AS dailyBudget FROM settings WHERE id = 1")
    .get();
}

router.get("/", (_req, res) => {
  res.json(getSettingsRow());
});

router.put("/", (req, res) => {
  const current = getSettingsRow();
  const { currency, dailyBudget } = req.body ?? {};

  const nextCurrency =
    typeof currency === "string" && currency.trim() ? currency.trim() : current.currency;
  const nextDailyBudget =
    dailyBudget !== undefined
      ? Math.max(0, Number(dailyBudget) || 0)
      : current.dailyBudget;

  db.prepare("UPDATE settings SET currency = ?, daily_budget = ? WHERE id = 1").run(
    nextCurrency,
    nextDailyBudget
  );

  res.json(getSettingsRow());
});

export default router;
