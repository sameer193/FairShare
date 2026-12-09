
const Group = require("../models/Group");
const Expense = require("../models/Expense");
const Settlement = require("../models/Settlement");
const { memberHasFinancialRecords } = require("./financeHelpers");

function safeDecodeParam(value) {
    if (typeof value !== "string") return "";
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
}

// CREATE a member
const createMember = async (req, res) => {
    try {
        const { groupId, name } = req.body;

        if (
            !groupId ||
            typeof name !== "string" ||
            !name.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Group ID and member name are required."
            });
        }

        const cleanName = name.trim();

        if (cleanName.length > 24) {
            return res.status(400).json({
                success: false,
                message: "Member name cannot exceed 24 characters."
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

        const alreadyExists = group.members.some(
            member => member.toLowerCase() === cleanName.toLowerCase()
        );

        if (alreadyExists) {
            return res.status(409).json({
                success: false,
                message: "This member already exists in the group."
            });
        }

        group.members.push(cleanName);
        await group.save();

        return res.status(201).json({
            success: true,
            message: "Member added successfully.",
            data: {
                groupId: group._id,
                name: cleanName
            }
        });
    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;

        return res.status(status).json({
            success: false,
            message: status === 400
                ? "Invalid group ID."
                : "Failed to create member."
        });
    }
};

// READ members
const getMembers = async (req, res) => {
    try {
        const { groupId } = req.query;
        const filter = {
            createdBy: req.user.userId
        };

        if (groupId) {
            filter._id = groupId;
        }

        const groups = await Group.find(filter)
            .select("_id name members");

        if (groupId && groups.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Group not found."
            });
        }

        const members = [];
        for (const group of groups) {
            for (const name of group.members) {
                members.push({
                    groupId: group._id,
                    groupName: group.name,
                    name
                });
            }
        }

        return res.status(200).json({
            success: true,
            count: members.length,
            data: members
        });
    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;

        return res.status(status).json({
            success: false,
            message: status === 400
                ? "Invalid group ID."
                : "Failed to fetch members."
        });
    }
};

// READ one member by group ID and member name
const getMemberById = async (req, res) => {
    try {
        const groupId = req.query.groupId;
        const rawName = typeof req.query.name === "string"
            ? req.query.name
            : safeDecodeParam(req.params.id);

        if (!groupId || typeof rawName !== "string" || !rawName.trim()) {
            return res.status(400).json({
                success: false,
                message: "Group ID and member name are required."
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

        const member = group.members.find(
            item => item.toLowerCase() === rawName.trim().toLowerCase()
        );

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: {
                groupId: group._id,
                groupName: group.name,
                name: member
            }
        });
    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;

        return res.status(status).json({
            success: false,
            message: status === 400
                ? "Invalid group ID."
                : "Failed to fetch member."
        });
    }
};

// UPDATE a member's name
const updateMember = async (req, res) => {
    try {
        const body = req.body || {};
        const groupId = body.groupId || req.query.groupId;
        const oldName = typeof body.oldName === "string"
            ? body.oldName
            : safeDecodeParam(req.params.id);
        const name = body.name;

        if (
            !groupId ||
            typeof oldName !== "string" ||
            !oldName.trim() ||
            typeof name !== "string" ||
            !name.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Group ID, old name, and new name are required."
            });
        }

        const cleanOldName = oldName.trim();
        const cleanName = name.trim();

        if (cleanName.length > 24) {
            return res.status(400).json({
                success: false,
                message: "Member name cannot exceed 24 characters."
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

        const memberIndex = group.members.findIndex(
            member => member.toLowerCase() === cleanOldName.toLowerCase()
        );

        if (memberIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Member not found."
            });
        }

        const duplicate = group.members.some(
            (member, index) =>
                index !== memberIndex &&
                member.toLowerCase() === cleanName.toLowerCase()
        );

        if (duplicate) {
            return res.status(409).json({
                success: false,
                message: "This member already exists in the group."
            });
        }

        const previousLower = group.members[memberIndex].trim().toLowerCase();
        group.members[memberIndex] = cleanName;
        await group.save();

        // Keep expenses and settlements synchronized when a member is renamed.
        const idStr = group._id.toString();
        const expenses = await Expense.find({ groupId: idStr });
        const settlements = await Settlement.find({ groupId: idStr });

        for (const expense of expenses) {
            let changed = false;
            if (String(expense.paidBy).trim().toLowerCase() === previousLower && expense.paidBy !== cleanName) {
                expense.paidBy = cleanName;
                changed = true;
            }
            for (const participant of expense.participants) {
                if (String(participant.memberId).trim().toLowerCase() === previousLower && participant.memberId !== cleanName) {
                    participant.memberId = cleanName;
                    changed = true;
                }
            }
            if (changed) await expense.save();
        }

        for (const settlement of settlements) {
            let changed = false;
            if (String(settlement.from).trim().toLowerCase() === previousLower && settlement.from !== cleanName) {
                settlement.from = cleanName;
                changed = true;
            }
            if (String(settlement.to).trim().toLowerCase() === previousLower && settlement.to !== cleanName) {
                settlement.to = cleanName;
                changed = true;
            }
            if (changed) await settlement.save();
        }

        return res.status(200).json({
            success: true,
            message: "Member updated successfully.",
            data: {
                groupId: group._id,
                name: cleanName
            }
        });
    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;

        return res.status(status).json({
            success: false,
            message: status === 400
                ? "Invalid group ID."
                : "Failed to update member."
        });
    }
};

// DELETE a member
const deleteMember = async (req, res) => {
    try {
        const body = req.body || {};
        const groupId = body.groupId || req.query.groupId;
        const rawName = typeof body.name === "string"
            ? body.name
            : safeDecodeParam(req.params.id);

        if (
            !groupId ||
            typeof rawName !== "string" ||
            !rawName.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Group ID and member name are required."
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

        const memberIndex = group.members.findIndex(
            member => member.toLowerCase() === rawName.trim().toLowerCase()
        );

        if (memberIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Member not found."
            });
        }

        const existingMember = group.members[memberIndex];
        if (await memberHasFinancialRecords(group._id, existingMember)) {
            return res.status(400).json({
                success: false,
                message: "Cannot remove a member who has existing expenses or payment records."
            });
        }

        group.members.splice(memberIndex, 1);
        await group.save();

        return res.status(200).json({
            success: true,
            message: "Member deleted successfully."
        });
    } catch (error) {
        const status = error.name === "CastError" ? 400 : 500;

        return res.status(status).json({
            success: false,
            message: status === 400
                ? "Invalid group ID."
                : "Failed to delete member."
        });
    }
};

module.exports = {
    createMember,
    getMembers,
    getMemberById,
    updateMember,
    deleteMember
};
