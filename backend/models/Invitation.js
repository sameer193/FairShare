const mongoose = require("mongoose");

const invitationSchema = new mongoose.Schema(
    {
        groupId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Group",
            required: true
        },

        invitedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            maxlength: 254,
            match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        },

        tokenHash: {
            type: String,
            required: true,
            unique: true,
            select: false,
            match: /^[a-f0-9]{64}$/
        },

        status: {
            type: String,
            enum: ["pending", "accepted", "revoked"],
            default: "pending"
        },

        expiresAt: {
            type: Date,
            required: true
        },

        acceptedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        acceptedAt: {
            type: Date,
            default: null
        }
    },

    {
        timestamps: true,

        toJSON: {
            transform(doc, ret) {
                delete ret.tokenHash;
                return ret;
            }
        }
    }
);


// Validate invitation acceptance details
invitationSchema.pre("validate", function () {

    if (this.status === "accepted") {

        if (!this.acceptedBy) {
            this.invalidate(
                "acceptedBy",
                "Accepted invitation must have a user."
            );
        }

        if (!this.acceptedAt) {
            this.invalidate(
                "acceptedAt",
                "Acceptance date is required."
            );
        }

    } else {

        if (this.acceptedBy || this.acceptedAt) {
            this.invalidate(
                "status",
                "Only accepted invitations can have acceptance details."
            );
        }
    }
});


// Check whether the invitation has expired
invitationSchema.methods.isExpired = function () {

    return this.expiresAt.getTime() <= Date.now();
};


// Check whether the invitation is available for acceptance
invitationSchema.methods.isAvailable = function () {

    return this.status === "pending" && !this.isExpired();
};


// Indexes for faster database queries
invitationSchema.index({
    groupId: 1,
    email: 1,
    status: 1
});

invitationSchema.index({
    groupId: 1,
    createdAt: -1
});


module.exports = mongoose.model(
    "Invitation",
    invitationSchema
);