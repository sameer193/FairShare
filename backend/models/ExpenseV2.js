
const mongoose = require("mongoose");

const {
    isValidPaise,
    moneyField
} = require("../utils/money");

const ObjectId = mongoose.Schema.Types.ObjectId;


// Payer information
const payerSchema = new mongoose.Schema(
    {
        memberId: {
            type: ObjectId,
            ref: "Member",
            required: true
        },

        amountPaise: moneyField(1)
    },
    {
        _id: false
    }
);


// Individual expense share
const shareSchema = new mongoose.Schema(
    {
        memberId: {
            type: ObjectId,
            ref: "Member",
            required: true
        },

        amountPaise: moneyField(0)
    },
    {
        _id: false
    }
);


// Main expense schema
const expenseSchema = new mongoose.Schema(
    {
        groupId: {
            type: ObjectId,
            ref: "Group",
            required: true
        },

        createdBy: {
            type: ObjectId,
            ref: "User",
            required: true
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200
        },

        amountPaise: moneyField(1),

        category: {
            type: String,
            enum: [
                "food",
                "travel",
                "shopping",
                "groceries",
                "rent",
                "utilities",
                "entertainment",
                "health",
                "education",
                "other"
            ],
            default: "other"
        },

        splitType: {
            type: String,
            enum: [
                "equal",
                "exact",
                "percentage",
                "ratio"
            ],
            default: "equal"
        },

        payers: {
            type: [payerSchema],
            required: true
        },

        shares: {
            type: [shareSchema],
            required: true
        },

        expenseDate: {
            type: Date,
            default: Date.now
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        }
    },
    {
        timestamps: true,
        collection: "expenses_v2"
    }
);


// Validate payers and shares
expenseSchema.pre("validate", async function () {

    const validateAllocation = (entries, field, minimum) => {

        if (
            !Array.isArray(entries) ||
            entries.length === 0 ||
            entries.length > 100
        ) {
            this.invalidate(
                field,
                "Between 1 and 100 entries are required."
            );

            return;
        }

        const memberIds = new Set();
        let total = 0;

        for (const entry of entries) {

            if (
                !entry ||
                !entry.memberId ||
                !isValidPaise(entry.amountPaise, minimum)
            ) {
                this.invalidate(
                    field,
                    "Invalid member or monetary amount."
                );

                return;
            }

            const memberId = entry.memberId.toString();

            if (memberIds.has(memberId)) {
                this.invalidate(
                    field,
                    "Duplicate members are not allowed."
                );

                return;
            }

            memberIds.add(memberId);

            total += entry.amountPaise;
        }

        if (total !== this.amountPaise) {
            this.invalidate(
                field,
                "Allocated amounts must equal the expense total."
            );
        }
    };

    validateAllocation(this.payers, "payers", 1);
    validateAllocation(this.shares, "shares", 0);
});


// Database indexes
expenseSchema.index({
    groupId: 1,
    expenseDate: -1
});

expenseSchema.index({
    groupId: 1,
    category: 1,
    expenseDate: -1
});

expenseSchema.index({
    createdBy: 1
});


module.exports = mongoose.model(
    "ExpenseV2",
    expenseSchema
);
