export const STORAGE_KEY = "personal_daily_expense_tracker_v1";

export const SECTION_META = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Overview of your income, daily spending, balance & savings",
  },
  "add-income": {
    title: "Add Income",
    subtitle: "Record salary, pocket money, allowance, or other income",
  },
  "add-expense": {
    title: "Add Expense",
    subtitle: "Record daily expenses like food, travel, shopping, education & bills",
  },
  transactions: {
    title: "Transaction History",
    subtitle: "View, filter, and manage all income and expense records",
  },
  "monthly-report": {
    title: "Monthly Report",
    subtitle: "Monthly income, expense totals, and spending charts",
  },
  savings: {
    title: "Savings Tracker",
    subtitle: "Set your savings goal and monitor your progress",
  },
};

export const INCOME_CATEGORIES = [
  { name: "Salary", description: "Regular monthly or weekly paychecks." },
  { name: "Pocket Money", description: "Personal spending money received." },
  { name: "Allowance", description: "Fixed periodic allowance or stipend." },
  { name: "Other Income", description: "Freelance work, gifts, refunds, or side income." },
];

export const EXPENSE_CATEGORIES = [
  { name: "Food", description: "Meals, groceries, coffee, snacks." },
  { name: "Travel", description: "Commute, fuel, tickets, rides." },
  { name: "Shopping", description: "Clothing, gadgets, personal items." },
  { name: "Education", description: "Books, courses, tuition, supplies." },
  { name: "Bills", description: "Rent, internet, utilities, subscriptions." },
  { name: "Other", description: "Miscellaneous or uncategorized expenses." },
];

export const CURRENCIES = [
  { symbol: "₹", label: "INR (₹)" },
  { symbol: "$", label: "USD ($)" },
  { symbol: "€", label: "EUR (€)" },
  { symbol: "£", label: "GBP (£)" },
];

export const CATEGORY_COLORS = {
  Bills: "#14b8a6",
  Shopping: "#f59e0b",
  Education: "#8b5cf6",
  Food: "#ef4444",
  Travel: "#3b82f6",
  Other: "#64748b",
};

const FALLBACK_COLORS = ["#06b6d4", "#ec4899", "#84cc16", "#f97316", "#6366f1"];

export function getCategoryColor(category, index = 0) {
  return CATEGORY_COLORS[category] || FALLBACK_COLORS[index % FALLBACK_COLORS.length];
}

export function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthStr() {
  return getTodayStr().slice(0, 7);
}

function offsetDateStr(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatMoney(amount, currency = "₹") {
  const num = Number(amount) || 0;
  const formatted = Math.abs(num).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${num < 0 ? "-" : ""}${currency}${formatted}`;
}

export function getSampleData() {
  const month = getCurrentMonthStr();
  const today = getTodayStr();
  return {
    currency: "₹",
    dailyBudget: 60,
    transactions: [
      {
        id: "sample-1",
        type: "expense",
        category: "Food",
        amount: 32.5,
        date: today,
        note: "Lunch & coffee",
      },
      {
        id: "sample-2",
        type: "expense",
        category: "Shopping",
        amount: 95,
        date: offsetDateStr(3),
        note: "Running shoes",
      },
      {
        id: "sample-3",
        type: "expense",
        category: "Education",
        amount: 65,
        date: offsetDateStr(4),
        note: "Online course book",
      },
      {
        id: "sample-4",
        type: "expense",
        category: "Travel",
        amount: 18,
        date: offsetDateStr(5),
        note: "Metro card top-up",
      },
      {
        id: "sample-5",
        type: "income",
        category: "Allowance",
        amount: 200,
        date: `${month}-03`,
        note: "Monthly allowance",
      },
      {
        id: "sample-6",
        type: "expense",
        category: "Bills",
        amount: 420,
        date: `${month}-02`,
        note: "Internet & utilities",
      },
      {
        id: "sample-7",
        type: "income",
        category: "Salary",
        amount: 2800,
        date: `${month}-01`,
        note: "Monthly salary",
      },
    ],
    savings: {
      goalName: "Emergency Fund",
      target: 1500,
      saved: 650,
    },
  };
}

export function getEmptyData(currency = "₹") {
  return {
    currency,
    dailyBudget: 50,
    transactions: [],
    savings: {
      goalName: "Emergency Fund",
      target: 1000,
      saved: 0,
    },
  };
}
