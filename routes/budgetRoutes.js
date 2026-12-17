
const express = require("express");
const jwt = require("jsonwebtoken");
const Budget = require("../models/Budget");
const Expense = require("../models/Expense");

const router = express.Router();

// Verify user token
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Access denied"
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.id;
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid token"
        });
    }
};

// Validate month format
const validMonth = (month) =>
    /^\d{4}-(0[1-9]|1[0-2])$/.test(month);

// Get expenses belonging to a month
const getMonthExpenses = async (userId, month) => {
    const [year, monthNumber] = month.split("-").map(Number);

    const startDate = new Date(Date.UTC(year, monthNumber - 1, 1));
    const endDate = new Date(Date.UTC(year, monthNumber, 1));

    return Expense.find({
        user: userId,
        date: {
            $gte: startDate,
            $lt: endDate
        }
    }).sort({ date: 1 });
};

// Create or update monthly budget
router.post("/", verifyToken, async (req, res) => {
    try {
        const { month, income, categories } = req.body;

        if (!month || income === undefined || !Array.isArray(categories)) {
            return res.status(400).json({
                message: "Month, income and categories are required"
            });
        }

        if (!validMonth(month)) {
            return res.status(400).json({
                message: "Invalid month format. Use YYYY-MM"
            });
        }

        if (!Number.isFinite(Number(income)) || Number(income) < 0) {
            return res.status(400).json({
                message: "Income must be a valid non-negative amount"
            });
        }

        const invalidCategory = categories.some(
            (item) =>
                !item.name ||
                !Number.isFinite(Number(item.amount)) ||
                Number(item.amount) < 0
        );

        if (invalidCategory) {
            return res.status(400).json({
                message: "Please provide valid category names and amounts"
            });
        }

        const existingBudget = await Budget.findOne({
            user: req.userId,
            month
        });

        if (existingBudget?.isClosed) {
            return res.status(403).json({
                message: "This month is closed. Reopen it before editing the budget."
            });
        }

        const budget = await Budget.findOneAndUpdate(
            { user: req.userId, month },
            {
                user: req.userId,
                month,
                income: Number(income),
                categories: categories.map((item) => ({
                    name: item.name,
                    amount: Number(item.amount)
                }))
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        res.status(200).json({
            message: "Monthly budget saved successfully",
            budget
        });

    } catch (error) {
        console.error("Budget save error:", error);

        res.status(500).json({
            message: "Failed to save monthly budget"
        });
    }
});

// Get all monthly budgets
router.get("/", verifyToken, async (req, res) => {
    try {
        const budgets = await Budget.find({
            user: req.userId
        }).sort({ month: -1 });

        res.json(budgets);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch budgets"
        });
    }
});

// Close a month and save its report snapshot
router.post("/:month/close", verifyToken, async (req, res) => {
    try {
        const { month } = req.params;

        if (!validMonth(month)) {
            return res.status(400).json({
                message: "Invalid month format. Use YYYY-MM"
            });
        }

        const budget = await Budget.findOne({
            user: req.userId,
            month
        });

        if (!budget) {
            return res.status(404).json({
                message: "Save a monthly budget before closing this month."
            });
        }

        if (budget.isClosed) {
            return res.status(400).json({
                message: "This month is already closed."
            });
        }

        const expenses = await getMonthExpenses(req.userId, month);

        const plannedTotal = budget.categories.reduce(
            (total, item) => total + Number(item.amount),
            0
        );

        const actualTotal = expenses.reduce(
            (total, item) => total + Number(item.amount),
            0
        );

        const unallocatedBalance = budget.income - plannedTotal;
        const remainingAllocated = plannedTotal - actualTotal;
        const totalSavings = budget.income - actualTotal;

        const reportCategories = budget.categories.map((item) => {
            const spent = expenses
                .filter((expense) => expense.category === item.name)
                .reduce(
                    (total, expense) => total + Number(expense.amount),
                    0
                );

            return {
                name: item.name,
                planned: Number(item.amount),
                spent,
                remaining: Number(item.amount) - spent
            };
        });

        budget.reportSnapshot = {
            income: budget.income,
            plannedTotal,
            actualTotal,
            unallocatedBalance,
            remainingAllocated,
            totalSavings,

            categories: reportCategories,

            expenses: expenses.map((expense) => ({
                title: expense.title,
                amount: expense.amount,
                category: expense.category,
                date: expense.date
            }))
        };

        budget.isClosed = true;
        budget.closedAt = new Date();

        await budget.save();

        res.json({
            message: "Month closed and report saved successfully!",
            budget
        });

    } catch (error) {
        console.error("Month closing error:", error);

        res.status(500).json({
            message: "Failed to close month"
        });
    }
});

// Reopen a previously closed month
router.post("/:month/reopen", verifyToken, async (req, res) => {
    try {
        const { month } = req.params;

        if (!validMonth(month)) {
            return res.status(400).json({
                message: "Invalid month format"
            });
        }

        const budget = await Budget.findOne({
            user: req.userId,
            month
        });

        if (!budget) {
            return res.status(404).json({
                message: "Monthly budget not found"
            });
        }

        if (!budget.isClosed) {
            return res.status(400).json({
                message: "This month is already open."
            });
        }

        budget.isClosed = false;
        budget.closedAt = null;
        budget.reportSnapshot = undefined;

        await budget.save();

        res.json({
            message: "Month reopened successfully. You can now make corrections.",
            budget
        });

    } catch (error) {
        console.error("Month reopening error:", error);

        res.status(500).json({
            message: "Failed to reopen month"
        });
    }
});

// Get a particular month's budget
router.get("/:month", verifyToken, async (req, res) => {
    try {
        const { month } = req.params;

        if (!validMonth(month)) {
            return res.status(400).json({
                message: "Invalid month format"
            });
        }

        const budget = await Budget.findOne({
            user: req.userId,
            month
        });

        if (!budget) {
            return res.status(404).json({
                message: "Budget not found for this month"
            });
        }

        res.json(budget);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch monthly budget"
        });
    }
});

module.exports = router;
