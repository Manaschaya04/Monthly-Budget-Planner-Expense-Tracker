
const mongoose = require("mongoose");

const budgetSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    month: {
        type: String,
        required: true
    },

    income: {
        type: Number,
        required: true,
        min: 0
    },

    categories: [
        {
            name: {
                type: String,
                required: true
            },
            amount: {
                type: Number,
                required: true,
                min: 0
            }
        }
    ],

    isClosed: {
        type: Boolean,
        default: false
    },

    closedAt: {
        type: Date,
        default: null
    },

    reportSnapshot: {
        income: { type: Number, default: 0 },
        plannedTotal: { type: Number, default: 0 },
        actualTotal: { type: Number, default: 0 },
        unallocatedBalance: { type: Number, default: 0 },
        remainingAllocated: { type: Number, default: 0 },
        totalSavings: { type: Number, default: 0 },

        categories: [
            {
                name: String,
                planned: Number,
                spent: Number,
                remaining: Number
            }
        ],

        expenses: [
            {
                title: String,
                amount: Number,
                category: String,
                date: Date
            }
        ]
    }

}, { timestamps: true });

budgetSchema.index(
    { user: 1, month: 1 },
    { unique: true }
);

module.exports = mongoose.model("Budget", budgetSchema);
