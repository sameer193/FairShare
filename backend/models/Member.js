
const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema(
    {
        groupId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Group",
            required: true
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,

            required: function () {
                return this.role === "admin";
            }
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 50
        },

        role: {
            type: String,
            enum: ["admin", "member"],
            default: "member"
        },

        addedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        joinedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// Quickly retrieve members of a group.
memberSchema.index({
    groupId: 1
});

// Quickly retrieve groups joined by a user.
memberSchema.index({
    userId: 1
});

// A registered user cannot join the same group twice.
memberSchema.index(
    {
        groupId: 1,
        userId: 1
    },
    {
        unique: true,

        partialFilterExpression: {
            userId: {
                $type: "objectId"
            }
        }
    }
);

module.exports = mongoose.model("Member", memberSchema);
