const mongoose = require("mongoose");

const authSessionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        familyId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        refreshTokenHash: {
            type: String,
            required: true,
            unique: true,
            select: false,
            match: /^[a-f0-9]{64}$/
        },

        expiresAt: {
            type: Date,
            required: true
        },

        usedAt: {
            type: Date,
            default: null
        },

        revokedAt: {
            type: Date,
            default: null
        },

        userAgent: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        }
    },

    {
        timestamps: true,

        toJSON: {
            transform(doc, ret) {
                delete ret.refreshTokenHash;
                return ret;
            }
        }
    }
);


// Check whether a session has expired
authSessionSchema.methods.isExpired = function () {

    return this.expiresAt.getTime() <= Date.now();
};


// Check whether a refresh token can still be used
authSessionSchema.methods.isActive = function () {

    return (
        !this.usedAt &&
        !this.revokedAt &&
        !this.isExpired()
    );
};


// Find sessions belonging to a particular user
authSessionSchema.index({
    userId: 1,
    createdAt: -1
});


// Find all tokens belonging to the same session family
authSessionSchema.index({
    familyId: 1
});


// Automatically remove expired session records
authSessionSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);


module.exports = mongoose.model(
    "AuthSession",
    authSessionSchema
);