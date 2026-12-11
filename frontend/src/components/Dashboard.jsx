import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { formatMoney } from "../constants";

function DailyBudgetForm({ dailyBudget, currency, onUpdateDailyBudget, onNotify }) {
  const [budgetInput, setBudgetInput] = useState(String(dailyBudget));

  const handleBudgetSubmit = (e) => {
    e.preventDefault();
    const parsed = Number(budgetInput);
    if (Number.isNaN(parsed) || parsed < 0) {
      onNotify("Please enter a valid daily budget.");
      return;
    }
    onUpdateDailyBudget(parsed);
    onNotify(`Daily budget updated to ${formatMoney(parsed, currency)}/day.`);
  };

  return (
    <form className="inline-form" onSubmit={handleBudgetSubmit}>
      <input
        type="number"
        min="0"
        step="0.01"
        placeholder="Set daily limit"
        aria-label="Daily budget target"
        value={budgetInput}
        onChange={(e) => setBudgetInput(e.target.value)}
      />
      <button type="submit" className="btn btn-primary btn-sm">
        Save
      </button>
    </form>
  );
}

export default function Dashboard({
  currency,
  dailyBudget,
  savings,
  summary,
  onUpdateDailyBudget,
  onNavigate,
  onNotify,
}) {

  const budgetPct =
    dailyBudget > 0
      ? Math.round((summary.todaySpending / dailyBudget) * 100)
      : summary.todaySpending > 0
      ? 100
      : 0;
  const clampedPct = Math.min(100, budgetPct);
  const remaining = dailyBudget - summary.todaySpending;

  let progressColor = "var(--income)";
  if (budgetPct >= 100) {
    progressColor = "var(--expense)";
  } else if (budgetPct >= 80) {
    progressColor = "#f59e0b";
  }

  return (
    <section className="view-section active">
      <div className="summary-grid">
        <article className="stat-card income-card">
          <div className="stat-header">
            <span>Total Income</span>
            <span className="badge badge-income">Inflow</span>
          </div>
          <div className="stat-value">
            {formatMoney(summary.totalIncome, currency)}
          </div>
          <p className="stat-meta">
            {summary.incomeCount}{" "}
            {summary.incomeCount === 1 ? "income entry" : "income entries"}
          </p>
        </article>

        <article className="stat-card expense-card">
          <div className="stat-header">
            <span>Total Expense</span>
            <span className="badge badge-expense">Outflow</span>
          </div>
          <div className="stat-value">
            {formatMoney(summary.totalExpense, currency)}
          </div>
          <p className="stat-meta">
            {summary.expenseCount}{" "}
            {summary.expenseCount === 1 ? "expense entry" : "expense entries"}
          </p>
        </article>

        <article className="stat-card balance-card">
          <div className="stat-header">
            <span>Available Balance</span>
            <span className="badge badge-balance">Net</span>
          </div>
          <div className="stat-value">
            {formatMoney(summary.availableBalance, currency)}
          </div>
          <p className="stat-meta">
            Today&apos;s spending: {formatMoney(summary.todaySpending, currency)}
          </p>
        </article>

        <article className="stat-card savings-card">
          <div className="stat-header">
            <span>Savings Summary</span>
            <span className="badge badge-savings">{summary.savingsPct}%</span>
          </div>
          <div className="stat-value">
            {formatMoney(savings.saved, currency)}
          </div>
          <div className="mini-progress">
            <div
              className="mini-progress-fill"
              style={{ width: `${summary.savingsPct}%` }}
            />
          </div>
          <p className="stat-meta">
            {savings.goalName}: {formatMoney(savings.target, currency)} goal
          </p>
        </article>
      </div>

      <div className="dashboard-grid">
        <article className="panel">
          <div className="panel-header">
            <h3>Daily Spending Monitor</h3>
            <span className="pill">Today</span>
          </div>
          <div className="daily-limit-row">
            <div>
              <p className="muted">Daily Budget Target</p>
              <strong>{formatMoney(dailyBudget, currency)} / day</strong>
            </div>
            <DailyBudgetForm
              key={dailyBudget}
              dailyBudget={dailyBudget}
              currency={currency}
              onUpdateDailyBudget={onUpdateDailyBudget}
              onNotify={onNotify}
            />
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${clampedPct}%`, background: progressColor }}
            />
          </div>
          {dailyBudget <= 0 ? (
            <p className="muted">
              Set a daily budget target above to track today&apos;s spending limit.
            </p>
          ) : remaining >= 0 ? (
            <p className="muted">
              You have <strong>{formatMoney(remaining, currency)}</strong> left
              in today&apos;s budget ({budgetPct}% used).
            </p>
          ) : (
            <p className="overspend-warning">
              Overspent by{" "}
              <strong>{formatMoney(Math.abs(remaining), currency)}</strong> today
              ({budgetPct}% of daily limit).
            </p>
          )}
        </article>

        <article className="panel">
          <div className="panel-header">
            <h3>Recent Transactions</h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm btn-with-icon"
              onClick={() => onNavigate("transactions")}
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {summary.recentTransactions.length === 0 ? (
            <div className="empty-state">
              No transactions recorded yet. Add an income or expense to get
              started!
            </div>
          ) : (
            <div className="recent-list">
              {summary.recentTransactions.map((tx) => {
                const isIncome = tx.type === "income";
                return (
                  <div key={tx.id} className="recent-item">
                    <div>
                      <div className="recent-item-title">
                        {tx.category}
                        {tx.note ? ` — ${tx.note}` : ""}
                      </div>
                      <div className="recent-item-meta">
                        {tx.date} • {tx.type.toUpperCase()}
                      </div>
                    </div>
                    <div
                      className={isIncome ? "amount-income" : "amount-expense"}
                    >
                      {isIncome ? "+" : "-"}
                      {formatMoney(tx.amount, currency)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
