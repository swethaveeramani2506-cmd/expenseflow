import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, "database.sqlite");

const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'expense' CHECK (type IN ('income', 'expense')),
    category TEXT NOT NULL DEFAULT 'General',
    amount REAL NOT NULL DEFAULT 0 CHECK (amount >= 0),
    date TEXT NOT NULL DEFAULT (date('now')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    category TEXT NOT NULL,
    amount REAL NOT NULL CHECK (amount >= 0),
    date TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS savings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    goal_name TEXT NOT NULL DEFAULT 'Emergency Fund',
    target REAL NOT NULL DEFAULT 1000,
    saved REAL NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    currency TEXT NOT NULL DEFAULT '₹',
    daily_budget REAL NOT NULL DEFAULT 50
  );

  INSERT OR IGNORE INTO savings (id, goal_name, target, saved)
  VALUES (1, 'Emergency Fund', 1000, 0);

  INSERT OR IGNORE INTO settings (id, currency, daily_budget)
  VALUES (1, '₹', 50);
`);

const { count } = db.prepare("SELECT COUNT(*) AS count FROM items").get();
if (count === 0) {
  const insertItem = db.prepare(
    "INSERT INTO items (title, type, category, amount, date) VALUES (?, ?, ?, ?, date('now'))"
  );
  insertItem.run("Monthly Salary", "income", "Salary", 3500);
  insertItem.run("Morning Coffee", "expense", "Food", 4.5);
}

export { db, dbPath };
