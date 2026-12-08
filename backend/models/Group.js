
const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        category: {
            type: String,
            enum: [
                "trip",
                "home",
                "couple",
                "friends",
                "family",
                "work",
                "other"
            ],
            default: "other"
        },

        currency: {
            type: String,
            enum: ["INR"],
            default: "INR"
        },

        coverImage: {
            type: String,
            default: ""
        },

        archivedAt: {
            type: Date,
            default: null
        },

        // Temporary compatibility with the old frontend
        // and existing controllers.
        members: [
            {
                type: String,
                trim: true
            }
        ]
    },
    {
        timestamps: true
    }
);

groupSchema.index({
    createdBy: 1,
    createdAt: -1
});

module.exports = mongoose.model("Group", groupSchema);
