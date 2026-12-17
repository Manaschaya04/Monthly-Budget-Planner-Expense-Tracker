
const express = require("express");
const jwt = require("jsonwebtoken");
const Expense = require("../models/Expense");
const Budget = require("../models/Budget");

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

// Check whether the expense's month is closed
const checkMonthOpen = async (userId, date) => {
    const expenseDate = new Date(date);

    if (Number.isNaN(expenseDate.getTime())) {
        return false;
    }

    const month = `${expenseDate.getUTCFullYear()}-${String(
        expenseDate.getUTCMonth() + 1
    ).padStart(2, "0")}`;

    const budget = await Budget.findOne({
        user: userId,
        month
    });

    return !budget?.isClosed;
};

// Add expense
router.post("/", verifyToken, async (req, res) => {
    try {
        const { title, amount, category, date } = req.body;

        if (
            !title ||
            !category ||
            !date ||
            !Number.isFinite(Number(amount)) ||
            Number(amount) <= 0
        ) {
            return res.status(400).json({
                message: "Please provide a valid title, amount, category and date."
            });
        }

        const expenseDate = new Date(date);

        if (Number.isNaN(expenseDate.getTime())) {
            return res.status(400).json({
                message: "Please provide a valid expense date."
            });
        }

        const isOpen = await checkMonthOpen(req.userId, expenseDate);

        if (!isOpen) {
            return res.status(403).json({
                message: "This month is closed. Reopen it before adding expenses."
            });
        }

        const expense = await Expense.create({
            user: req.userId,
            title,
            amount: Number(amount),
            category,
            date: expenseDate
        });

        res.status(201).json({
            message: "Expense added successfully",
            expense
        });

    } catch (error) {
        console.error("Add expense error:", error);

        res.status(500).json({
            message: "Failed to add expense"
        });
    }
});

// Get all expenses
router.get("/", verifyToken, async (req, res) => {
    try {
        const expenses = await Expense.find({
            user: req.userId
        }).sort({ date: 1 });

        res.json(expenses);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch expenses"
        });
    }
});

// Delete expense
router.delete("/:id", verifyToken, async (req, res) => {
    try {
        const expense = await Expense.findOne({
            _id: req.params.id,
            user: req.userId
        });

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        const isOpen = await checkMonthOpen(req.userId, expense.date);

        if (!isOpen) {
            return res.status(403).json({
                message: "This month is closed. Reopen it before deleting expenses."
            });
        }

        await Expense.deleteOne({
            _id: expense._id,
            user: req.userId
        });

        res.json({
            message: "Expense deleted successfully"
        });

    } catch (error) {
        console.error("Delete expense error:", error);

        res.status(500).json({
            message: "Failed to delete expense"
        });
    }
});

module.exports = router;
