import { useState } from "react";
import {
  INCOME_CATEGORIES,
  EXPENSE_CATEGORIES,
  getTodayStr,
  formatMoney,
} from "../constants";

export default function TransactionForm({ type, currency, onAddTransaction, onNotify }) {
  const isIncome = type === "income";
  const categories = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(categories[0].name);
  const [date, setDate] = useState(getTodayStr);
  const [note, setNote] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      onNotify("Please enter a valid positive amount.");
      return;
    }

    onAddTransaction({
      type,
      category,
      amount: numericAmount,
      date,
      note,
    });

    onNotify(
      `${isIncome ? "Income" : "Expense"} of ${formatMoney(numericAmount, currency)} added!`
    );
    setAmount("");
    setNote("");
  };

  return (
    <section className="view-section active">
      <div className="form-layout">
        <article className="panel form-panel">
          <div className="panel-header">
            <h3>{isIncome ? "Record Daily Income" : "Record Daily Expense"}</h3>
            <span className={`badge ${isIncome ? "badge-income" : "badge-expense"}`}>
              {isIncome ? "Income" : "Expense"}
            </span>
          </div>

          <form className="stacked-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor={`${type}-amount`}>Amount ({currency})</label>
              <input
                id={`${type}-amount`}
                type="number"
                min="0.01"
                step="0.01"
                required
                placeholder={isIncome ? "e.g. 1500.00" : "e.g. 24.50"}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor={`${type}-category`}>
                {isIncome ? "Income Source" : "Category"}
              </label>
              <select
                id={`${type}-category`}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                {categories.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor={`${type}-date`}>Date</label>
              <input
                id={`${type}-date`}
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor={`${type}-note`}>Description / Note (optional)</label>
              <input
                id={`${type}-note`}
                type="text"
                maxLength={80}
                placeholder={
                  isIncome
                    ? "e.g. Monthly salary, freelance bonus"
                    : "e.g. Lunch, bus pass, electricity bill"
                }
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className={`btn ${isIncome ? "btn-income" : "btn-expense"}`}
            >
              {isIncome ? "Add Income" : "Add Expense"}
            </button>
          </form>
        </article>

        <article className="panel tips-panel">
          <h3>{isIncome ? "Income Categories" : "Expense Categories"}</h3>
          <ul className="info-list">
            {categories.map((cat) => (
              <li key={cat.name}>
                <strong>{cat.name}:</strong> {cat.description}
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
