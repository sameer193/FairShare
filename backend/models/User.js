
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 50
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false
        },

        avatarUrl: {
            type: String,
            default: ""
        },

        bio: {
            type: String,
            trim: true,
            maxlength: 200,
            default: ""
        },

        emailVerifiedAt: {
            type: Date,
            default: null
        },

        lastLoginAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true,

        toJSON: {
            transform: function (doc, ret) {
                delete ret.password;
                delete ret.__v;

                return ret;
            }
        }
    }
);

module.exports = mongoose.model("User", userSchema);
