import { useState, useRef, useCallback } from "react";
import { SECTION_META } from "./constants";
import { useExpenseStore } from "./hooks/useExpenseStore";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Dashboard from "./components/Dashboard";
import TransactionForm from "./components/TransactionForm";
import TransactionHistory from "./components/TransactionHistory";
import MonthlyReport from "./components/MonthlyReport";
import SavingsTracker from "./components/SavingsTracker";
import Toast from "./components/Toast";

export default function App() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState({ message: "", visible: false });
  const toastTimerRef = useRef(null);

  const {
    state,
    summary,
    setCurrency,
    setDailyBudget,
    addTransaction,
    deleteTransaction,
    updateSavingsGoal,
    addSavingsContribution,
    loadSampleData,
    resetAllData,
  } = useExpenseStore();

  const notify = useCallback((message) => {
    setToast({ message, visible: true });
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2400);
  }, []);

  const handleLoadSample = () => {
    loadSampleData();
    notify("Sample data loaded.");
  };

  const handleResetData = () => {
    if (
      window.confirm(
        "Are you sure you want to clear all transactions and reset your savings goal?"
      )
    ) {
      resetAllData();
      notify("All data has been reset.");
    }
  };

  const meta = SECTION_META[activeSection] || SECTION_META.dashboard;

  return (
    <div className="app-shell">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        currency={state.currency}
        onCurrencyChange={(c) => {
          setCurrency(c);
          notify(`Currency changed to ${c}`);
        }}
        onLoadSample={handleLoadSample}
        onResetData={handleResetData}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-wrapper">
        <Topbar
          title={meta.title}
          subtitle={meta.subtitle}
          onToggleMenu={() => setSidebarOpen((prev) => !prev)}
          onQuickNav={setActiveSection}
        />

        <main className="content">
          {activeSection === "dashboard" && (
            <Dashboard
              currency={state.currency}
              dailyBudget={state.dailyBudget}
              savings={state.savings}
              summary={summary}
              onUpdateDailyBudget={setDailyBudget}
              onNavigate={setActiveSection}
              onNotify={notify}
            />
          )}

          {activeSection === "add-income" && (
            <TransactionForm
              key="income-form"
              type="income"
              currency={state.currency}
              onAddTransaction={addTransaction}
              onNotify={notify}
            />
          )}

          {activeSection === "add-expense" && (
            <TransactionForm
              key="expense-form"
              type="expense"
              currency={state.currency}
              onAddTransaction={addTransaction}
              onNotify={notify}
            />
          )}

          {activeSection === "transactions" && (
            <TransactionHistory
              transactions={summary.sortedTransactions}
              currency={state.currency}
              onDeleteTransaction={deleteTransaction}
              onNotify={notify}
            />
          )}

          {activeSection === "monthly-report" && (
            <MonthlyReport
              transactions={state.transactions}
              currency={state.currency}
            />
          )}

          {activeSection === "savings" && (
            <SavingsTracker
              savings={state.savings}
              currency={state.currency}
              onUpdateGoal={updateSavingsGoal}
              onAddContribution={addSavingsContribution}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      <Toast message={toast.message} visible={toast.visible} />
    </div>
  );
}
