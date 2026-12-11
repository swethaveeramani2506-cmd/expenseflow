import { Router } from "express";
import { db } from "../../db.js";

const router = Router();

function getSavingsRow() {
  const row = db
    .prepare("SELECT goal_name AS goalName, target, saved FROM savings WHERE id = 1")
    .get();
  return row;
}

router.get("/", (_req, res) => {
  res.json(getSavingsRow());
});

router.put("/", (req, res) => {
  const current = getSavingsRow();
  const { goalName, target, saved } = req.body ?? {};

  const nextGoalName =
    typeof goalName === "string" && goalName.trim()
      ? goalName.trim()
      : current.goalName;
  const nextTarget =
    target !== undefined ? Math.max(1, Number(target) || 1) : current.target;
  const nextSaved =
    saved !== undefined
      ? Math.max(0, Math.round((Number(saved) || 0) * 100) / 100)
      : current.saved;

  db.prepare("UPDATE savings SET goal_name = ?, target = ?, saved = ? WHERE id = 1").run(
    nextGoalName,
    nextTarget,
    nextSaved
  );

  res.json(getSavingsRow());
});

router.post("/contribute", (req, res) => {
  const amount = Number(req.body?.amount);
  if (!Number.isFinite(amount) || amount < 0) {
    return res.status(400).json({ error: "amount must be a non-negative number" });
  }

  const current = getSavingsRow();
  const nextSaved = Math.round((current.saved + amount) * 100) / 100;

  db.prepare("UPDATE savings SET saved = ? WHERE id = 1").run(nextSaved);
  return res.json(getSavingsRow());
});

export default router;
