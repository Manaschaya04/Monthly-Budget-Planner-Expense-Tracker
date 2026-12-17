
import { useEffect, useState } from "react";
import axios from "axios";
import "./index.css";

const API = "http://localhost:5000/api";

const categories = [
  { name: "Fixed Expenses", icon: "🏠" },
  { name: "Shopping", icon: "🛍️" },
  { name: "Food", icon: "🍽️" },
  { name: "Medical", icon: "❤️" },
  { name: "Transportation", icon: "🚗" },
  { name: "Fitness", icon: "💪" },
  { name: "Entertainment", icon: "🎬" },
  { name: "Family & Education", icon: "📚" }
];

const currentMonth = new Date().toISOString().slice(0, 7);

const emptyAllocations = () =>
  categories.map((item) => ({ name: item.name, amount: 0 }));

const formatAmount = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

const formatMonth = (month) => {
  if (!month) return "";
  const [year, monthNumber] = month.split("-");
  return new Date(Number(year), Number(monthNumber) - 1).toLocaleDateString(
    "en-IN",
    { month: "long", year: "numeric" }
  );
};

const getExpenseMonth = (expense) => {
  const date = new Date(expense.date);
  return date.toISOString().slice(0, 7);
};

const sortExpensesByDate = (items) =>
  [...items].sort(
    (a, b) =>
      new Date(a.date).getTime() - new Date(b.date).getTime()
  );

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const [expenses, setExpenses] = useState([]);
  const [savedBudgets, setSavedBudgets] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);

  const [showPreviousReports, setShowPreviousReports] = useState(false);

  const [income, setIncome] = useState("");
  const [allocations, setAllocations] = useState(emptyAllocations());
  const [budgetSaved, setBudgetSaved] = useState(false);
  const [budgetLoadedMonth, setBudgetLoadedMonth] = useState("");

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(
    `${currentMonth}-${new Date().getDate().toString().padStart(2, "0")}`
  );

  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const fetchExpenses = async () => {
    try {
      const response = await axios.get(`${API}/expenses`, authHeaders);
      setExpenses(response.data);
    } catch (error) {
      setMessage("Unable to load expenses.");
    }
  };

  const fetchBudgets = async () => {
    try {
      const response = await axios.get(`${API}/budgets`, authHeaders);
      setSavedBudgets(response.data || []);
    } catch (error) {
      setMessage("Unable to load monthly records.");
    }
  };

  const fetchBudget = async (month) => {
    setBudgetLoadedMonth("");

    try {
      const response = await axios.get(
        `${API}/budgets/${month}`,
        authHeaders
      );

      setIncome(String(response.data.income));

      const savedCategories = response.data.categories || [];

      setAllocations(
        categories.map((item) => {
          const saved = savedCategories.find(
            (entry) => entry.name === item.name
          );

          return {
            name: item.name,
            amount: saved ? Number(saved.amount) : 0
          };
        })
      );

      setBudgetSaved(true);
      setBudgetLoadedMonth(month);
    } catch (error) {
      if (error.response?.status === 404) {
        setIncome("");
        setAllocations(emptyAllocations());
        setBudgetSaved(false);
        setBudgetLoadedMonth(month);
      } else {
        setMessage("Unable to load monthly budget.");
      }
    }
  };

  useEffect(() => {
    if (token) {
      fetchExpenses();
      fetchBudgets();
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchBudget(selectedMonth);
    }

    setDate((previousDate) => {
      const day = previousDate.slice(8, 10) || "01";
      const lastDay = new Date(
        Number(selectedMonth.slice(0, 4)),
        Number(selectedMonth.slice(5, 7)),
        0
      ).getDate();

      return `${selectedMonth}-${String(
        Math.min(Number(day), lastDay)
      ).padStart(2, "0")}`;
    });
  }, [selectedMonth, token]);

  // Automatically save the budget after the user stops typing.
  useEffect(() => {
    if (!token || budgetLoadedMonth !== selectedMonth) return;

    const numericIncome = Number(income);

    if (!Number.isFinite(numericIncome) || numericIncome <= 0) {
      setBudgetSaved(false);
      return;
    }

    const totalAllocation = allocations.reduce(
      (total, item) => total + Number(item.amount || 0),
      0
    );

    if (
      allocations.some(
        (item) =>
          !Number.isFinite(Number(item.amount)) ||
          Number(item.amount) < 0
      ) ||
      totalAllocation > numericIncome
    ) {
      setBudgetSaved(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        await axios.post(
          `${API}/budgets`,
          {
            month: selectedMonth,
            income: numericIncome,
            categories: allocations.map((item) => ({
              name: item.name,
              amount: Number(item.amount)
            }))
          },
          authHeaders
        );

        setBudgetSaved(true);
        await fetchBudgets();
      } catch (error) {
        setBudgetSaved(false);
        setMessage(
          error.response?.data?.message ||
            "Unable to automatically save your budget."
        );
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [token, selectedMonth, income, allocations, budgetLoadedMonth]);

  const handleAuth = async (e) => {
    e.preventDefault();

    try {
      const endpoint = isLogin ? "login" : "register";

      const response = await axios.post(
        `${API}/auth/${endpoint}`,
        isLogin ? { email, password } : { name, email, password }
      );

      if (isLogin) {
        localStorage.setItem("token", response.data.token);
        setToken(response.data.token);
      }

      setMessage(response.data.message);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Authentication failed"
      );
    }
  };

  const handleAllocationChange = (categoryName, value) => {
    setAllocations((previous) =>
      previous.map((item) =>
        item.name === categoryName
          ? { ...item, amount: value }
          : item
      )
    );
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setMessage("Please enter an expense title.");
      return;
    }

    if (!category) {
      setMessage("Please select an expense category.");
      return;
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      setMessage("Please enter an amount greater than zero.");
      return;
    }

    if (date.slice(0, 7) !== selectedMonth) {
      setMessage("Please choose a date from the selected month.");
      return;
    }

    try {
      await axios.post(
        `${API}/expenses`,
        {
          title: title.trim(),
          amount: Number(amount),
          category,
          date
        },
        authHeaders
      );

      setTitle("");
      setAmount("");
      setCategory("");
      setMessage("Expense added successfully! 🌸");
      await fetchExpenses();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to add expense."
      );
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(`${API}/expenses/${id}`, authHeaders);
      setMessage("Expense deleted successfully!");
      await fetchExpenses();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to delete expense."
      );
    }
  };

  // Clear login credentials when the user logs out.
  const handleLogout = () => {
    localStorage.removeItem("token");

    setToken("");
    setName("");
    setEmail("");
    setPassword("");
    setIsLogin(true);

    setExpenses([]);
    setSavedBudgets([]);
    setShowPreviousReports(false);
    setBudgetLoadedMonth("");
    setMessage("");
  };

  const monthlyExpenses = sortExpensesByDate(
    expenses.filter(
      (expense) => getExpenseMonth(expense) === selectedMonth
    )
  );

  const plannedTotal = allocations.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const actualTotal = monthlyExpenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );

  const unallocatedBalance = Number(income || 0) - plannedTotal;
  const availableBalance = Number(income || 0) - actualTotal;

  // Only show previous months that have expenses AND a saved income.
  const availableReportMonths = [
    ...new Set(
      expenses
        .map((expense) => getExpenseMonth(expense))
        .filter((month) => month < selectedMonth)
    )
  ]
    .filter((month) => {
      const budget = savedBudgets.find(
        (item) => item.month === month
      );

      return Number(budget?.income) > 0;
    })
    .sort((a, b) => b.localeCompare(a));

  if (!token) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1>🌷 Expense Tracker</h1>
          <p className="subtitle">
            Plan your budget. Enjoy your life.
          </p>

          <h2>{isLogin ? "Welcome Back!" : "Create Account"}</h2>

          <form onSubmit={handleAuth} className="auth-form">
            {!isLogin && (
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
            />

            <button type="submit" className="primary-button">
              {isLogin ? "Login" : "Register"}
            </button>
          </form>

          <p className="message">{message}</p>

          <button
            className="switch-button"
            onClick={() => {
              setIsLogin(!isLogin);
              setName("");
              setEmail("");
              setPassword("");
              setMessage("");
            }}
          >
            {isLogin
              ? "Create a new account"
              : "Already registered? Login"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>MY MONTHLY BUDGET</h1>
          <p>Plan your spending. Save a little. Smile a lot. 🌷</p>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <section className="month-section">
        <label htmlFor="budget-month">🌸 Select Month</label>
        <input
          id="budget-month"
          type="month"
          value={selectedMonth}
          onChange={(e) => {
            setSelectedMonth(e.target.value);
            setShowPreviousReports(false);
          }}
        />
      </section>

      <section className="add-expense-section">
        <h2>💰 Monthly Income & Budget Plan</h2>

        <div className="budget-form">
          <label htmlFor="income">Your monthly income (₹)</label>
          <input
            id="income"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter your monthly salary"
            value={income}
            onChange={(e) => setIncome(e.target.value)}
          />

          <h3>🌷 Allocate your income</h3>

          <div className="allocation-grid">
            {categories.map((item) => (
              <div className="allocation-item" key={item.name}>
                <label htmlFor={`allocation-${item.name}`}>
                  {item.icon} {item.name}
                </label>

                <input
                  id={`allocation-${item.name}`}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Budget amount (₹)"
                  value={
                    allocations.find(
                      (entry) => entry.name === item.name
                    )?.amount ?? 0
                  }
                  onChange={(e) =>
                    handleAllocationChange(item.name, e.target.value)
                  }
                />
              </div>
            ))}
          </div>

          <div className="budget-preview">
            <p>
              Planned budget: <strong>{formatAmount(plannedTotal)}</strong>
            </p>
            <p>
              Unallocated balance:{" "}
              <strong>{formatAmount(unallocatedBalance)}</strong>
            </p>
            <p>
              {budgetSaved
                ? "💗 Budget saved automatically!"
                : "Your budget will save automatically after you finish editing. 🌸"}
            </p>
          </div>
        </div>
      </section>

      {/* Category-wise Tracking */}
      <section className="category-section">
        <h2>🌸 Category-wise Tracking</h2>

        <div className="category-grid">
          {categories.map((item) => {
            const planned = Number(
              allocations.find(
                (entry) => entry.name === item.name
              )?.amount || 0
            );

            const spent = monthlyExpenses
              .filter((expense) => expense.category === item.name)
              .reduce(
                (total, expense) => total + Number(expense.amount),
                0
              );

            const remaining = planned - spent;
            const percentage =
              planned > 0
                ? Math.min((spent / planned) * 100, 100)
                : 0;

            return (
              <div className="category-card" key={item.name}>
                <div className="category-heading">
                  <span className="category-icon">{item.icon}</span>
                  <h3>{item.name}</h3>
                </div>

                <p>Planned: {formatAmount(planned)}</p>
                <p>Spent: {formatAmount(spent)}</p>
                <p>Remaining: {formatAmount(remaining)}</p>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Monthly Overview */}
      <section className="category-section">
        <h2>✨ Your Monthly Overview</h2>

        <div className="summary-grid">
          <div className="summary-card income-card">
            <span>💰 MONTHLY INCOME</span>
            <h2>{formatAmount(income)}</h2>
          </div>

          <div className="summary-card planned-card">
            <span>🎀 PLANNED BUDGET</span>
            <h2>{formatAmount(plannedTotal)}</h2>
          </div>

          <div className="summary-card spent-card">
            <span>🛍️ ACTUAL SPENT</span>
            <h2>{formatAmount(actualTotal)}</h2>
          </div>

          <div className="summary-card balance-card">
            <span>🌱 AVAILABLE BALANCE</span>
            <h2>{formatAmount(availableBalance)}</h2>
          </div>
        </div>
      </section>

      <section className="add-expense-section">
        <h2>➕ Add New Expense</h2>

        <form onSubmit={handleAddExpense} className="expense-form">
          <input
            type="text"
            placeholder="Expense title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <input
            type="number"
            placeholder="Amount (₹)"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          >
            <option value="">Select category</option>
            {categories.map((item) => (
              <option value={item.name} key={item.name}>
                {item.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <button type="submit" className="add-button">
            Add Expense
          </button>
        </form>

        <p className="message">{message}</p>
      </section>

      <section className="expense-list-section">
        <h2>📋 Expense History — {formatMonth(selectedMonth)}</h2>

        {monthlyExpenses.length === 0 ? (
          <p className="empty-message">
            No expenses found for this month. Add your first expense! 💗
          </p>
        ) : (
          <div className="expense-list">
            {monthlyExpenses.map((expense) => (
              <div className="expense-item" key={expense._id}>
                <div>
                  <h3>{expense.title}</h3>
                  <p>{expense.category}</p>
                  <small>
                    {new Date(expense.date).toLocaleDateString("en-IN")}
                  </small>
                </div>

                <div className="expense-actions">
                  <strong>{formatAmount(expense.amount)}</strong>
                  <button
                    className="delete-button"
                    onClick={() => handleDelete(expense._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Previous Month Savings */}
      <section className="category-section">
        {!showPreviousReports ? (
          <div className="budget-preview">
            <h3>📊 Previous Month Records</h3>
            <p>
              Check your savings from previously recorded months. 🌷
            </p>

            <button
              type="button"
              className="add-button"
              onClick={() => setShowPreviousReports(true)}
            >
              📊 View Previous Month Records
            </button>
          </div>
        ) : (
          <>
            <div className="month-section">
              <h2>📊 Previous Month Savings</h2>

              <button
                type="button"
                className="delete-button"
                onClick={() => setShowPreviousReports(false)}
              >
                ✖ Close
              </button>
            </div>

            {availableReportMonths.length === 0 ? (
              <p className="empty-message">
                No previous month savings records available yet. 💗
              </p>
            ) : (
              <div className="expense-list">
                {availableReportMonths.map((month) => {
                  const budget = savedBudgets.find(
                    (item) => item.month === month
                  );

                  const monthExpenses = expenses.filter(
                    (expense) => getExpenseMonth(expense) === month
                  );

                  const monthSpent = monthExpenses.reduce(
                    (total, expense) =>
                      total + Number(expense.amount),
                    0
                  );

                  const savings = Number(budget.income) - monthSpent;

                  return (
                    <div className="expense-item" key={month}>
                      <div>
                        <h3>{formatMonth(month)}</h3>
                      </div>

                      <div className="expense-actions">
                        <span>SAVINGS</span>
                        <strong>{formatAmount(savings)}</strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </section>

      <footer className="dashboard-footer">
        Made with ❤️ | My Monthly Budget Planner
      </footer>
    </div>
  );
}

export default App;
