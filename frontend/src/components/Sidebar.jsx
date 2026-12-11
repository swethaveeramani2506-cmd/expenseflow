import {
  LayoutDashboard,
  TrendingUp,
  Receipt,
  History,
  PieChart,
  Target,
  Database,
  RotateCcw,
} from "lucide-react";
import { CURRENCIES } from "../constants";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "add-income", label: "Add Income", icon: TrendingUp },
  { id: "add-expense", label: "Add Expense", icon: Receipt },
  { id: "transactions", label: "Transaction History", icon: History },
  { id: "monthly-report", label: "Monthly Report", icon: PieChart },
  { id: "savings", label: "Savings Tracker", icon: Target },
];

export default function Sidebar({
  activeSection,
  onSelectSection,
  currency,
  onCurrencyChange,
  onLoadSample,
  onResetData,
  isOpen,
  onClose,
}) {
  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`sidebar ${isOpen ? "open" : ""}`}
        aria-label="Primary Navigation"
      >
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            {currency}
          </div>
          <div>
            <h1>ExpenseFlow</h1>
            <p>Daily Money Manager</p>
          </div>
        </div>

        <nav className="nav-links">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`nav-btn ${activeSection === id ? "active" : ""}`}
              onClick={() => {
                onSelectSection(id);
                onClose();
              }}
            >
              <Icon size={18} strokeWidth={2} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="currency-picker">
            <label htmlFor="currencySelect">Currency</label>
            <select
              id="currencySelect"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value)}
            >
              {CURRENCIES.map((c) => (
                <option key={c.symbol} value={c.symbol}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sidebar-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm sidebar-action-btn"
              onClick={onLoadSample}
              title="Load sample transactions"
            >
              <Database size={14} aria-hidden="true" />
              <span>Sample Data</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm danger-text sidebar-action-btn"
              onClick={onResetData}
              title="Clear all data"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
