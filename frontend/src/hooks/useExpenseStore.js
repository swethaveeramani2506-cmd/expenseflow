import { useState, useEffect, useCallback, useMemo } from "react";
import { STORAGE_KEY, getSampleData, getEmptyData, getTodayStr } from "../constants";

const API_BASE = import.meta.env.VITE_API_URL || "/api";

async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API ${res.status} on ${path}`);
  }
  return res.json();
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.savings) {
        return {
          currency: parsed.currency || "₹",
          dailyBudget: Number(parsed.dailyBudget) >= 0 ? Number(parsed.dailyBudget) : 50,
          transactions: parsed.transactions,
          savings: {
            goalName: parsed.savings.goalName || "Emergency Fund",
            target: Number(parsed.savings.target) > 0 ? Number(parsed.savings.target) : 1000,
            saved: Number(parsed.savings.saved) >= 0 ? Number(parsed.savings.saved) : 0,
          },
        };
      }
    }
  } catch {
    // Fallback to empty data while backend loads
  }
  return getEmptyData();
}

export function useExpenseStore() {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    let cancelled = false;

    async function hydrateFromBackend() {
      try {
        const [transactions, savings, settings] = await Promise.all([
          apiRequest("/transactions"),
          apiRequest("/savings"),
          apiRequest("/settings"),
        ]);

        if (cancelled) return;

        setState({
          currency: settings.currency || "₹",
          dailyBudget: Number(settings.dailyBudget) >= 0 ? Number(settings.dailyBudget) : 50,
          transactions: Array.isArray(transactions) ? transactions : [],
          savings: {
            goalName: savings.goalName || "Emergency Fund",
            target: Number(savings.target) > 0 ? Number(savings.target) : 1000,
            saved: Number(savings.saved) >= 0 ? Number(savings.saved) : 0,
          },
        });
      } catch (err) {
        console.error("Failed to load data from backend:", err);
      }
    }

    hydrateFromBackend();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const setCurrency = useCallback((currency) => {
    setState((prev) => ({ ...prev, currency }));
    apiRequest("/settings", {
      method: "PUT",
      body: JSON.stringify({ currency }),
    }).catch((err) => console.error("Failed to update currency:", err));
  }, []);

  const setDailyBudget = useCallback((dailyBudget) => {
    const val = Math.max(0, Number(dailyBudget) || 0);
    setState((prev) => ({ ...prev, dailyBudget: val }));
    apiRequest("/settings", {
      method: "PUT",
      body: JSON.stringify({ dailyBudget: val }),
    }).catch((err) => console.error("Failed to update daily budget:", err));
  }, []);

  const addTransaction = useCallback(({ type, category, amount, date, note }) => {
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const newTx = {
      id,
      type,
      category,
      amount: Math.round(Number(amount) * 100) / 100,
      date,
      note: (note || "").trim(),
    };

    setState((prev) => ({
      ...prev,
      transactions: [newTx, ...prev.transactions],
    }));

    apiRequest("/transactions", {
      method: "POST",
      body: JSON.stringify(newTx),
    }).catch((err) => console.error("Failed to save transaction:", err));
  }, []);

  const deleteTransaction = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== id),
    }));

    apiRequest(`/transactions/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }).catch((err) => console.error("Failed to delete transaction:", err));
  }, []);

  const updateSavingsGoal = useCallback(({ goalName, target }) => {
    const cleanName = goalName.trim() || "Savings Goal";
    const cleanTarget = Math.max(1, Number(target) || 1);

    setState((prev) => ({
      ...prev,
      savings: {
        ...prev.savings,
        goalName: cleanName,
        target: cleanTarget,
      },
    }));

    apiRequest("/savings", {
      method: "PUT",
      body: JSON.stringify({ goalName: cleanName, target: cleanTarget }),
    }).catch((err) => console.error("Failed to update savings goal:", err));
  }, []);

  const addSavingsContribution = useCallback((amount) => {
    const addVal = Math.max(0, Number(amount) || 0);
    setState((prev) => ({
      ...prev,
      savings: {
        ...prev.savings,
        saved: Math.round((prev.savings.saved + addVal) * 100) / 100,
      },
    }));

    apiRequest("/savings/contribute", {
      method: "POST",
      body: JSON.stringify({ amount: addVal }),
    }).catch((err) => console.error("Failed to add savings contribution:", err));
  }, []);

  const loadSampleData = useCallback(() => {
    const sample = getSampleData();
    setState(sample);
    apiRequest("/state", {
      method: "PUT",
      body: JSON.stringify(sample),
    }).catch((err) => console.error("Failed to load sample data:", err));
  }, []);

  const resetAllData = useCallback(() => {
    setState((prev) => {
      const empty = getEmptyData(prev.currency);
      apiRequest("/state", {
        method: "PUT",
        body: JSON.stringify(empty),
      }).catch((err) => console.error("Failed to reset data:", err));
      return empty;
    });
  }, []);

  const summary = useMemo(() => {
    const today = getTodayStr();
    let totalIncome = 0;
    let totalExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;
    let todaySpending = 0;

    for (const tx of state.transactions) {
      if (tx.type === "income") {
        totalIncome += tx.amount;
        incomeCount += 1;
      } else {
        totalExpense += tx.amount;
        expenseCount += 1;
        if (tx.date === today) {
          todaySpending += tx.amount;
        }
      }
    }

    const sortedTransactions = [...state.transactions].sort((a, b) =>
      b.date.localeCompare(a.date)
    );

    const savingsPct =
      state.savings.target > 0
        ? Math.min(100, Math.round((state.savings.saved / state.savings.target) * 100))
        : 0;

    return {
      totalIncome,
      totalExpense,
      availableBalance: totalIncome - totalExpense,
      incomeCount,
      expenseCount,
      todaySpending,
      recentTransactions: sortedTransactions.slice(0, 5),
      sortedTransactions,
      savingsPct,
    };
  }, [state.transactions, state.savings]);

  return {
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
  };
}
