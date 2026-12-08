
const mongoose = require("mongoose");

const { moneyField } = require("../utils/money");

const ObjectId = mongoose.Schema.Types.ObjectId;

const settlementSchema = new mongoose.Schema(
    {
        groupId: {
            type: ObjectId,
            ref: "Group",
            required: true
        },

        fromMemberId: {
            type: ObjectId,
            ref: "Member",
            required: true
        },

        toMemberId: {
            type: ObjectId,
            ref: "Member",
            required: true
        },

        amountPaise: moneyField(1),

        method: {
            type: String,
            enum: [
                "cash",
                "upi",
                "bank_transfer",
                "other"
            ],
            default: "other"
        },

        createdBy: {
            type: ObjectId,
            ref: "User",
            required: true
        },

        note: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        },

        settledAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true,
        collection: "settlements_v2"
    }
);


// A member cannot pay themselves.
settlementSchema.pre("validate", async function () {

    if (
        this.fromMemberId &&
        this.toMemberId &&
        this.fromMemberId.equals(this.toMemberId)
    ) {
        this.invalidate(
            "toMemberId",
            "Sender and receiver must be different members."
        );
    }
});


// Database indexes
settlementSchema.index({
    groupId: 1,
    settledAt: -1
});

settlementSchema.index({
    groupId: 1,
    fromMemberId: 1
});

settlementSchema.index({
    groupId: 1,
    toMemberId: 1
});


module.exports = mongoose.model(
    "SettlementV2",
    settlementSchema
);
