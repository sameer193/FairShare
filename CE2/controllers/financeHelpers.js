const Expense = require("../models/Expense");
const Settlement = require("../models/Settlement");

const MAX_PAISE = 1000000000;
const MAX_MEMBER_NAME_LENGTH = 24;

// Convert a rupee amount (up to 2 decimal places) into integer paise.
function toPaise(value) {
    let text = "";
    if (typeof value === "number" && Number.isFinite(value)) {
        text = String(value);
    } else if (typeof value === "string") {
        text = value.trim();
    }

    if (!/^\d+(\.\d{1,2})?$/.test(text)) {
        return null;
    }

    const paise = Math.round(Number(text) * 100);
    if (paise < 0 || paise > MAX_PAISE) {
        return null;
    }

    return paise;
}

// Find a member in Group.members (ignoring letter case) and return their saved name.
function findCanonicalMember(members, candidate) {
    if (typeof candidate !== "string" || !candidate.trim()) {
        return null;
    }

    const target = candidate.trim().toLowerCase();
    return members.find(member => member.trim().toLowerCase() === target) || null;
}

// Check that every member name is non-empty, <= 24 chars, and not repeated.
function normalizeMemberList(rawMembers) {
    if (!Array.isArray(rawMembers)) {
        return { error: "Members must be an array." };
    }

    const normalized = [];
    const seenNames = [];

    for (const raw of rawMembers) {
        if (typeof raw !== "string" || !raw.trim()) {
            return { error: "Members must be an array of non-empty names." };
        }

        const clean = raw.trim();
        if (clean.length > MAX_MEMBER_NAME_LENGTH) {
            return { error: `Member name cannot exceed ${MAX_MEMBER_NAME_LENGTH} characters.` };
        }

        const key = clean.toLowerCase();
        if (seenNames.includes(key)) {
            return { error: "Duplicate member names are not allowed." };
        }

        seenNames.push(key);
        normalized.push(clean);
    }

    return { members: normalized };
}

// Validate participants belong to the group, appear once, and add up to amountPaise.
function validateExpenseParticipants(groupMembers, amountPaise, participantList) {
    if (!Array.isArray(participantList) || participantList.length === 0) {
        return { error: "At least one participant is required." };
    }

    const normalized = [];
    const seenParticipants = [];
    let shareSum = 0;

    for (const participant of participantList) {
        if (!participant || typeof participant.memberId !== "string" || !participant.memberId.trim()) {
            return { error: "Each participant must have a valid member ID and non-negative share amount." };
        }

        const canonicalId = findCanonicalMember(groupMembers, participant.memberId);
        if (!canonicalId) {
            return { error: `Participant "${participant.memberId.trim()}" is not a member of this group.` };
        }

        const key = canonicalId.toLowerCase();
        if (seenParticipants.includes(key)) {
            return { error: `Duplicate participant "${canonicalId}" is not allowed.` };
        }
        seenParticipants.push(key);

        const sharePaise = toPaise(participant.shareAmount);
        if (sharePaise === null) {
            return { error: "Each participant share must be a non-negative amount with up to two decimal places." };
        }

        shareSum += sharePaise;
        normalized.push({
            memberId: canonicalId,
            shareAmount: sharePaise / 100
        });
    }

    if (shareSum !== amountPaise) {
        return { error: "Individual shares must equal the total expense." };
    }

    return { participants: normalized };
}

// Calculate net balances (in paise) for every member of a group.
function calculateGroupBalancesPaise(members, expenses, settlements) {
    const balances = {};

    for (const member of members) {
        balances[member] = 0;
    }

    for (const expense of expenses) {
        const payer = findCanonicalMember(members, expense.paidBy);
        const amountPaise = Math.round(Number(expense.amount) * 100);
        if (payer) {
            balances[payer] += amountPaise;
        }

        const list = expense.participants || [];
        for (const participant of list) {
            const member = findCanonicalMember(members, participant.memberId);
            if (member) {
                balances[member] -= Math.round(Number(participant.shareAmount) * 100);
            }
        }
    }

    for (const settlement of settlements) {
        const sender = findCanonicalMember(members, settlement.from);
        const receiver = findCanonicalMember(members, settlement.to);
        const amountPaise = Math.round(Number(settlement.amount) * 100);
        if (sender) {
            balances[sender] += amountPaise;
        }
        if (receiver) {
            balances[receiver] -= amountPaise;
        }
    }

    return balances;
}

// Return true if a member is referenced in any expense or settlement for this group.
async function memberHasFinancialRecords(groupId, memberName) {
    const target = memberName.trim().toLowerCase();
    const idStr = String(groupId);

    const expenses = await Expense.find({ groupId: idStr });
    for (const expense of expenses) {
        if (String(expense.paidBy).trim().toLowerCase() === target) {
            return true;
        }
        for (const participant of expense.participants || []) {
            if (String(participant.memberId).trim().toLowerCase() === target) {
                return true;
            }
        }
    }

    const settlements = await Settlement.find({ groupId: idStr });
    for (const settlement of settlements) {
        if (
            String(settlement.from).trim().toLowerCase() === target ||
            String(settlement.to).trim().toLowerCase() === target
        ) {
            return true;
        }
    }

    return false;
}

module.exports = {
    toPaise,
    findCanonicalMember,
    normalizeMemberList,
    validateExpenseParticipants,
    calculateGroupBalancesPaise,
    memberHasFinancialRecords
};
