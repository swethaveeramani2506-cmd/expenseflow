import { useState, useMemo } from "react";
import {
  formatMoney,
  getCurrentMonthStr,
  getCategoryColor,
} from "../constants";

export default function MonthlyReport({ transactions, currency }) {
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthStr);

  const report = useMemo(() => {
    const monthlyTx = transactions.filter((tx) =>
      selectedMonth ? tx.date.startsWith(selectedMonth) : true
    );

    let income = 0;
    let expense = 0;
    const byCategory = {};

    for (const tx of monthlyTx) {
      if (tx.type === "income") {
        income += tx.amount;
      } else {
        expense += tx.amount;
        byCategory[tx.category] = (byCategory[tx.category] || 0) + tx.amount;
      }
    }

    const categories = Object.entries(byCategory)
      .sort((a, b) => b[1] - a[1])
      .map(([name, amount], idx) => ({
        name,
        amount,
        pct: expense > 0 ? Math.round((amount / expense) * 100) : 0,
        color: getCategoryColor(name, idx),
      }));

    return {
      income,
      expense,
      netSavings: income - expense,
      categories,
    };
  }, [transactions, selectedMonth]);

  // SVG Donut geometry
  const radius = 82;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = useMemo(() => {
    let offset = 0;
    return report.categories.map((cat) => {
      const segLen =
        report.expense > 0 ? (cat.amount / report.expense) * circumference : 0;
      const segment = {
        ...cat,
        dashArray: `${segLen} ${circumference - segLen}`,
        dashOffset: -offset,
      };
      offset += segLen;
      return segment;
    });
  }, [report.categories, report.expense, circumference]);

  // SVG Bar geometry
  const maxVal = Math.max(report.income, report.expense, 1);
  const maxBarHeight = 140;
  const incomeHeight = (report.income / maxVal) * maxBarHeight;
  const expenseHeight = (report.expense / maxVal) * maxBarHeight;
  const baseLineY = 195;

  return (
    <section className="view-section active">
      <div className="panel report-controls">
        <div>
          <h3>Monthly Financial Report</h3>
          <p className="muted">
            Analyze monthly income, expenses, and category spending patterns.
          </p>
        </div>
        <div className="month-selector">
          <label htmlFor="reportMonth">Select Month</label>
          <input
            type="month"
            id="reportMonth"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          />
        </div>
      </div>

      <div className="summary-grid three-col">
        <article className="stat-card income-card">
          <span className="stat-label">Monthly Income</span>
          <div className="stat-value">
            {formatMoney(report.income, currency)}
          </div>
        </article>
        <article className="stat-card expense-card">
          <span className="stat-label">Monthly Expense</span>
          <div className="stat-value">
            {formatMoney(report.expense, currency)}
          </div>
        </article>
        <article className="stat-card balance-card">
          <span className="stat-label">Monthly Net Savings</span>
          <div className="stat-value">
            {formatMoney(report.netSavings, currency)}
          </div>
        </article>
      </div>

      <div className="charts-grid">
        <article className="panel">
          <div className="panel-header">
            <h3>Expense Breakdown by Category</h3>
          </div>
          {report.categories.length === 0 ? (
            <div className="empty-state">
              No expense data recorded for this month.
            </div>
          ) : (
            <div className="chart-box">
              <svg
                width="240"
                height="240"
                viewBox="0 0 240 240"
                role="img"
                aria-label="Expense breakdown donut chart"
              >
                <g transform="rotate(-90 120 120)">
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.name}
                      cx="120"
                      cy="120"
                      r={radius}
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth="26"
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                    />
                  ))}
                </g>
                <text
                  x="120"
                  y="116"
                  textAnchor="middle"
                  className="donut-total-label"
                >
                  Total Spent
                </text>
                <text
                  x="120"
                  y="136"
                  textAnchor="middle"
                  className="donut-total-value"
                >
                  {formatMoney(report.expense, currency)}
                </text>
              </svg>

              <div className="chart-legend">
                {report.categories.map((cat) => (
                  <div key={cat.name} className="legend-item">
                    <div className="legend-left">
                      <span
                        className="legend-dot"
                        style={{ background: cat.color }}
                      />
                      <span>{cat.name}</span>
                    </div>
                    <strong>
                      {formatMoney(cat.amount, currency)} ({cat.pct}%)
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>

        <article className="panel">
          <div className="panel-header">
            <h3>Income vs Expense Comparison</h3>
          </div>
          <div className="chart-box vertical">
            <svg
              width="420"
              height="240"
              viewBox="0 0 420 240"
              className="bar-chart-svg"
              role="img"
              aria-label="Income vs Expense comparison bar chart"
            >
              <line
                x1="40"
                y1={baseLineY}
                x2="380"
                y2={baseLineY}
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />

              {/* Income Bar */}
              <rect
                x="100"
                y={baseLineY - incomeHeight}
                width="80"
                height={Math.max(incomeHeight, 2)}
                rx="6"
                fill="#059669"
              />
              <text
                x="140"
                y={baseLineY - incomeHeight - 10}
                textAnchor="middle"
                className="bar-value-text"
              >
                {formatMoney(report.income, currency)}
              </text>
              <text
                x="140"
                y={baseLineY + 22}
                textAnchor="middle"
                className="bar-label-text"
              >
                Income
              </text>

              {/* Expense Bar */}
              <rect
                x="240"
                y={baseLineY - expenseHeight}
                width="80"
                height={Math.max(expenseHeight, 2)}
                rx="6"
                fill="#dc2626"
              />
              <text
                x="280"
                y={baseLineY - expenseHeight - 10}
                textAnchor="middle"
                className="bar-value-text"
              >
                {formatMoney(report.expense, currency)}
              </text>
              <text
                x="280"
                y={baseLineY + 22}
                textAnchor="middle"
                className="bar-label-text"
              >
                Expense
              </text>
            </svg>
          </div>
        </article>
      </div>
    </section>
  );
}
