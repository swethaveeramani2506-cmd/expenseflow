import { Menu, Plus, Minus } from "lucide-react";

export default function Topbar({ title, subtitle, onToggleMenu, onQuickNav }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-toggle"
          onClick={onToggleMenu}
          aria-label="Toggle Menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h2>{title}</h2>
          <p className="subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="btn btn-income btn-sm btn-with-icon"
          onClick={() => onQuickNav("add-income")}
        >
          <Plus size={15} />
          <span>Income</span>
        </button>
        <button
          type="button"
          className="btn btn-expense btn-sm btn-with-icon"
          onClick={() => onQuickNav("add-expense")}
        >
          <Minus size={15} />
          <span>Expense</span>
        </button>
      </div>
    </header>
  );
}
