
const express = require("express");
const router = express.Router();

const Settlement = require("../models/Settlement");
const Group = require("../models/Group");
const Expense = require("../models/Expense");
const {
    toPaise,
    findCanonicalMember,
    calculateGroupBalancesPaise
} = require("../controllers/financeHelpers");

// Get settlements for the logged-in user's group.
router.get("/", async function (req, res) {
    try {
        const groupId = req.query.groupId;

        if (!groupId) {
            return res.status(400).json({
                success: false,
                message: "Group ID is required."
            });
        }

        const group = await Group.findOne({
            _id: groupId,
            createdBy: req.user.userId
        });

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found."
            });
        }

        const settlements = await Settlement.find({
            groupId: group._id.toString()
        }).sort({ settledAt: -1 });

        res.json({
            success: true,
            count: settlements.length,
            data: settlements
        });
    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;
        res.status(status).json({
            success: false,
            message: status === 400 ? "Invalid group ID." : "Could not load settlements."
        });
    }
});

// Record a settlement payment.
router.post("/", async function (req, res) {
    try {
        const { groupId, from, to, amount, note } = req.body || {};
        const amountPaise = toPaise(amount);

        if (
            typeof groupId !== "string" || !groupId.trim() ||
            typeof from !== "string" || !from.trim() ||
            typeof to !== "string" || !to.trim() ||
            from.trim().toLowerCase() === to.trim().toLowerCase() ||
            amountPaise === null || amountPaise <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide a group, two different members, and a valid amount."
            });
        }

        const group = await Group.findOne({
            _id: groupId.trim(),
            createdBy: req.user.userId
        });

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found."
            });
        }

        const canonicalFrom = findCanonicalMember(group.members, from);
        const canonicalTo = findCanonicalMember(group.members, to);

        if (!canonicalFrom || !canonicalTo || canonicalFrom.toLowerCase() === canonicalTo.toLowerCase()) {
            return res.status(400).json({
                success: false,
                message: "Both members must belong to this group."
            });
        }

        const idStr = group._id.toString();
        const [expenses, existingSettlements] = await Promise.all([
            Expense.find({ groupId: idStr }).lean(),
            Settlement.find({ groupId: idStr }).lean()
        ]);

        const balances = calculateGroupBalancesPaise(group.members, expenses, existingSettlements);
        const senderBalance = balances[canonicalFrom] || 0;
        const receiverBalance = balances[canonicalTo] || 0;

        if (senderBalance >= 0 || receiverBalance <= 0 || amountPaise > Math.min(-senderBalance, receiverBalance)) {
            return res.status(400).json({
                success: false,
                message: "Payment cannot exceed the outstanding debt or credit."
            });
        }

        const settlement = await Settlement.create({
            groupId: idStr,
            from: canonicalFrom,
            to: canonicalTo,
            amount: amountPaise / 100,
            note: typeof note === "string" ? note.trim() : ""
        });

        res.status(201).json({
            success: true,
            message: "Settlement recorded successfully.",
            data: settlement
        });
    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;
        res.status(status).json({
            success: false,
            message: status === 400 ? "Invalid group ID." : "Could not record settlement."
        });
    }
});

// Delete a settlement payment.
router.delete("/:id", async function (req, res) {
    try {
        const groupId = req.query.groupId;

        if (!groupId) {
            return res.status(400).json({
                success: false,
                message: "Group ID is required."
            });
        }

        const group = await Group.findOne({
            _id: groupId,
            createdBy: req.user.userId
        });

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found."
            });
        }

        const settlement = await Settlement.findOneAndDelete({
            _id: req.params.id,
            groupId: group._id.toString()
        });

        if (!settlement) {
            return res.status(404).json({
                success: false,
                message: "Settlement not found."
            });
        }

        res.json({
            success: true,
            message: "Settlement removed successfully."
        });
    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;
        res.status(status).json({
            success: false,
            message: status === 400 ? "Invalid settlement or group ID." : "Could not delete settlement."
        });
    }
});

module.exports = router;
