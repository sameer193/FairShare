const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
    {
        groupId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Group",
            required: true
        },

        actorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        action: {
            type: String,

            enum: [
                "group_created",
                "group_updated",
                "group_archived",

                "member_added",
                "member_joined",
                "member_removed",
                "member_role_changed",

                "invitation_created",
                "invitation_accepted",
                "invitation_revoked",

                "expense_created",
                "expense_updated",
                "expense_deleted",

                "settlement_recorded",
                "settlement_reversed"
            ],

            required: true
        },

        targetType: {
            type: String,

            enum: [
                "group",
                "member",
                "invitation",
                "expense",
                "settlement"
            ],

            required: true
        },

        targetId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500
        }
    },

    {
        timestamps: true
    }
);


// Retrieve recent group activity efficiently
activityLogSchema.index({
    groupId: 1,
    createdAt: -1
});


// Retrieve activity performed by a particular user
activityLogSchema.index({
    actorId: 1,
    createdAt: -1
});


module.exports = mongoose.model(
    "ActivityLog",
    activityLogSchema
);