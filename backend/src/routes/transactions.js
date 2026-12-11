import crypto from "node:crypto";
import { Router } from "express";
import { db } from "../../db.js";

const router = Router();

router.get("/", (req, res) => {
  const { type, category, month, search } = req.query;
  const conditions = [];
  const params = [];

  if (type === "income" || type === "expense") {
    conditions.push("type = ?");
    params.push(type);
  }
  if (typeof category === "string" && category.trim()) {
    conditions.push("category = ?");
    params.push(category.trim());
  }
  if (typeof month === "string" && /^\d{4}-\d{2}$/.test(month.trim())) {
    conditions.push("substr(date, 1, 7) = ?");
    params.push(month.trim());
  }
  if (typeof search === "string" && search.trim()) {
    conditions.push("(LOWER(note) LIKE ? OR LOWER(category) LIKE ?)");
    const term = `%${search.trim().toLowerCase()}%`;
    params.push(term, term);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `SELECT id, type, category, amount, date, note, created_at
       FROM transactions
       ${whereClause}
       ORDER BY date DESC, created_at DESC`
    )
    .all(...params);

  res.json(rows);
});

router.get("/:id", (req, res) => {
  const row = db
    .prepare(
      "SELECT id, type, category, amount, date, note, created_at FROM transactions WHERE id = ?"
    )
    .get(req.params.id);

  if (!row) {
    return res.status(404).json({ error: "Transaction not found" });
  }
  return res.json(row);
});

router.post("/", (req, res) => {
  const { id, type, category, amount, date, note } = req.body ?? {};

  if (type !== "income" && type !== "expense") {
    return res.status(400).json({ error: "type must be 'income' or 'expense'" });
  }
  if (!category || typeof category !== "string") {
    return res.status(400).json({ error: "category is required" });
  }
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount < 0) {
    return res.status(400).json({ error: "amount must be a non-negative number" });
  }
  if (!date || typeof date !== "string") {
    return res.status(400).json({ error: "date is required" });
  }

  const txId = typeof id === "string" && id.trim() ? id.trim() : crypto.randomUUID();
  const cleanAmount = Math.round(numericAmount * 100) / 100;
  const cleanNote = typeof note === "string" ? note.trim() : "";

  db.prepare(
    `INSERT INTO transactions (id, type, category, amount, date, note)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(txId, type, category.trim(), cleanAmount, date.trim(), cleanNote);

  const created = db
    .prepare(
      "SELECT id, type, category, amount, date, note, created_at FROM transactions WHERE id = ?"
    )
    .get(txId);

  return res.status(201).json(created);
});

router.put("/:id", (req, res) => {
  const existing = db
    .prepare("SELECT id, type, category, amount, date, note FROM transactions WHERE id = ?")
    .get(req.params.id);

  if (!existing) {
    return res.status(404).json({ error: "Transaction not found" });
  }

  const { type, category, amount, date, note } = req.body ?? {};
  const nextType = type !== undefined ? type : existing.type;
  if (nextType !== "income" && nextType !== "expense") {
    return res.status(400).json({ error: "type must be 'income' or 'expense'" });
  }

  const nextCategory =
    category !== undefined ? String(category).trim() : existing.category;
  if (!nextCategory) {
    return res.status(400).json({ error: "category is required" });
  }

  const nextAmountRaw = amount !== undefined ? Number(amount) : existing.amount;
  if (!Number.isFinite(nextAmountRaw) || nextAmountRaw < 0) {
    return res.status(400).json({ error: "amount must be a non-negative number" });
  }
  const nextAmount = Math.round(nextAmountRaw * 100) / 100;

  const nextDate = date !== undefined ? String(date).trim() : existing.date;
  if (!nextDate) {
    return res.status(400).json({ error: "date is required" });
  }

  const nextNote = note !== undefined ? String(note).trim() : existing.note;

  db.prepare(
    `UPDATE transactions
     SET type = ?, category = ?, amount = ?, date = ?, note = ?
     WHERE id = ?`
  ).run(nextType, nextCategory, nextAmount, nextDate, nextNote, req.params.id);

  const updated = db
    .prepare(
      "SELECT id, type, category, amount, date, note, created_at FROM transactions WHERE id = ?"
    )
    .get(req.params.id);

  return res.json(updated);
});

router.delete("/:id", (req, res) => {
  const result = db.prepare("DELETE FROM transactions WHERE id = ?").run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: "Transaction not found" });
  }
  return res.json({ deleted: true, id: req.params.id });
});

export default router;
