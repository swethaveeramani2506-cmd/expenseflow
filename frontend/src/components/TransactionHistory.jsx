import { useState, useMemo } from "react";
import { Download, Trash2 } from "lucide-react";
import { formatMoney, getCurrentMonthStr } from "../constants";

export default function TransactionHistory({
  transactions,
  currency,
  onDeleteTransaction,
  onNotify,
}) {
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState(getCurrentMonthStr);
  const [searchQuery, setSearchQuery] = useState("");

  const availableCategories = useMemo(() => {
    const set = new Set(transactions.map((tx) => tx.category));
    return Array.from(set).sort();
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (categoryFilter !== "all" && tx.category !== categoryFilter) return false;
      if (monthFilter && !tx.date.startsWith(monthFilter)) return false;
      if (q) {
        const hay = `${tx.category} ${tx.note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, typeFilter, categoryFilter, monthFilter, searchQuery]);

  const handleExportCsv = () => {
    if (filtered.length === 0) {
      onNotify("No transactions to export.");
      return;
    }

    const escapeCsv = (val) => {
      const str = String(val ?? "");
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = ["Date", "Type", "Category", "Note", "Amount"];
    const rows = filtered.map((tx) => [
      escapeCsv(tx.date),
      escapeCsv(tx.type),
      escapeCsv(tx.category),
      escapeCsv(tx.note),
      tx.amount.toFixed(2),
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `expenseflow-transactions-${monthFilter || "all"}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify(`Exported ${filtered.length} transactions to CSV.`);
  };

  return (
    <section className="view-section active">
      <article className="panel">
        <div className="panel-header wrap-header">
          <h3>Transaction History</h3>
          <div className="filters-bar">
            <select
              aria-label="Filter by type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expense Only</option>
            </select>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <input
              type="month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              aria-label="Filter by month"
            />

            {monthFilter && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setMonthFilter("")}
                title="Show all months"
              >
                All Months
              </button>
            )}

            <input
              type="search"
              placeholder="Search note or category..."
              aria-label="Search transactions"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <button
              type="button"
              className="btn btn-ghost btn-sm btn-with-icon"
              onClick={handleExportCsv}
            >
              <Download size={14} aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="table-responsive">
          <table className="tx-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Note</th>
                <th className="text-right">Amount</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    No matching transactions found.
                  </td>
                </tr>
              ) : (
                filtered.map((tx) => {
                  const isIncome = tx.type === "income";
                  return (
                    <tr key={tx.id}>
                      <td>{tx.date}</td>
                      <td>
                        <span
                          className={`badge ${
                            isIncome ? "badge-income" : "badge-expense"
                          }`}
                        >
                          {isIncome ? "Income" : "Expense"}
                        </span>
                      </td>
                      <td>{tx.category}</td>
                      <td>{tx.note || "—"}</td>
                      <td
                        className={`text-right ${
                          isIncome ? "amount-income" : "amount-expense"
                        }`}
                      >
                        {isIncome ? "+" : "-"}
                        {formatMoney(tx.amount, currency)}
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm danger-text btn-with-icon inline-delete-btn"
                          onClick={() => {
                            onDeleteTransaction(tx.id);
                            onNotify("Transaction deleted.");
                          }}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}
