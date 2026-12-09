
const Group = require("../models/Group");
const User = require("../models/User");
const Expense = require("../models/Expense");
const Settlement = require("../models/Settlement");
const { normalizeMemberList, memberHasFinancialRecords } = require("./financeHelpers");

// CREATE a group

const createGroup = async (req, res) => {
    try {
        const { name, description, members } = req.body || {};

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Group name is required."
            });
        }

        if (!req.user || !req.user.userId) {
            return res.status(401).json({
                success: false,
                message: "Please log in to create a group."
            });
        }

        if (
            members !== undefined &&
            !Array.isArray(members)
        ) {
            return res.status(400).json({
                success: false,
                message: "Members must be an array."
            });
        }

        // Find the creator using their user ID.
        const creator = await User.findById(req.user.userId);

        if (!creator) {
            return res.status(404).json({
                success: false,
                message: "Group creator not found."
            });
        }

        // Validate and deduplicate supplied members before prepending the creator.
        let groupMembers = [];
        if (members !== undefined) {
            const { members: normalizedMembers, error } = normalizeMemberList(members);
            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error
                });
            }
            groupMembers = normalizedMembers;
        }

        // Avoid adding the creator twice.
        const creatorAlreadyAdded = groupMembers.some(
            member =>
                typeof member === "string" &&
                member.toLowerCase() === creator.name.toLowerCase()
        );

        // Automatically include the creator.
        if (!creatorAlreadyAdded) {
            groupMembers.unshift(creator.name);
        }

        // Create the group with the creator included.
        const group = await Group.create({
            name: name.trim(),
            description:
                typeof description === "string"
                    ? description.trim()
                    : "",
            createdBy: req.user.userId,
            members: groupMembers
        });

        return res.status(201).json({
            success: true,
            message: "Group created successfully.",
            data: group
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create group."
        });
    }
};


// READ all groups

const getGroups = async (req, res) => {
    try {
        const groups = await Group.find({
            createdBy: req.user.userId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: groups.length,
            data: groups
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve groups."
        });
    }
};


// READ one group

const getGroupById = async (req, res) => {
    try {
        const group = await Group.findOne({
            _id: req.params.id,
            createdBy: req.user.userId
        });

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: group
        });

    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;

        return res.status(status).json({
            success: false,
            message: status === 400
                ? "Invalid group ID."
                : "Failed to retrieve group."
        });
    }
};


// UPDATE a group

const updateGroup = async (req, res) => {
    try {
        const allowedFields = ["name", "description", "members"];
        const updates = {};

        const body = req.body || {};

        // Accept only fields that are allowed to change.
        for (const field of allowedFields) {
            if (body[field] !== undefined) {
                updates[field] = body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update."
            });
        }

        if (
            updates.name !== undefined &&
            (typeof updates.name !== "string" || !updates.name.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Group name must be a non-empty string."
            });
        }

        if (updates.name !== undefined) {
            updates.name = updates.name.trim();
        }

        if (
            updates.description !== undefined &&
            typeof updates.description !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Description must be a string."
            });
        }

        const existingGroup = await Group.findOne({
            _id: req.params.id,
            createdBy: req.user.userId
        });

        if (!existingGroup) {
            return res.status(404).json({
                success: false,
                message: "Group not found."
            });
        }

        if (updates.members !== undefined) {
            const { members: normalizedMembers, error } = normalizeMemberList(updates.members);
            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error
                });
            }

            for (const existingMember of existingGroup.members) {
                const stillInGroup = normalizedMembers.some(
                    member => member.toLowerCase() === existingMember.trim().toLowerCase()
                );
                if (!stillInGroup) {
                    const hasRecords = await memberHasFinancialRecords(existingGroup._id, existingMember);
                    if (hasRecords) {
                        return res.status(400).json({
                            success: false,
                            message: "Cannot remove members who have existing expenses or payment records."
                        });
                    }
                }
            }

            updates.members = normalizedMembers;
        }

        const group = await Group.findOneAndUpdate(
            {
                _id: req.params.id,
                createdBy: req.user.userId
            },
            { $set: updates },
            { new: true, runValidators: true }
        );

        return res.status(200).json({
            success: true,
            message: "Group updated successfully.",
            data: group
        });

    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;

        return res.status(status).json({
            success: false,
            message: status === 400
                ? "Invalid group ID."
                : "Failed to update group."
        });
    }
};


// DELETE a group

const deleteGroup = async (req, res) => {
    try {
        const group = await Group.findOne({
            _id: req.params.id,
            createdBy: req.user.userId
        });

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found."
            });
        }

        const idStr = group._id.toString();
        const existingExpense = await Expense.findOne({ groupId: idStr });
        const existingSettlement = await Settlement.findOne({ groupId: idStr });

        if (existingExpense || existingSettlement) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete a group containing financial records."
            });
        }

        await group.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Group deleted successfully."
        });

    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;

        return res.status(status).json({
            success: false,
            message: status === 400
                ? "Invalid group ID."
                : "Failed to delete group."
        });
    }
};


module.exports = {
    createGroup,
    getGroups,
    getGroupById,
    updateGroup,
    deleteGroup
};
