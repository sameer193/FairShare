const Expense = require("../models/Expense");
const Settlement = require("../models/Settlement");

const MAX_PAISE = 1000000000;

/**
 * Converts a non-negative currency value (up to 2 decimals) into integer paise.
 */
function toPaise(value) {
    const text = typeof value === "number"
        ? (Number.isFinite(value) ? String(value) : "")
        : typeof value === "string"
            ? value.trim()
            : "";

    if (!/^\d+(\.\d{1,2})?$/.test(text)) {
        return null;
    }

    const paise = Math.round(Number(text) * 100);
    if (!Number.isSafeInteger(paise) || paise > MAX_PAISE) {
        return null;
    }

    return paise;
}

/**
 * Matches a member name case-insensitively against Group.members and returns canonical casing.
 */
function findCanonicalMember(members, candidate) {
    if (typeof candidate !== "string" || !candidate.trim()) {
        return null;
    }

    const target = candidate.trim().toLowerCase();
    return members.find(member => member.trim().toLowerCase() === target) || null;
}

/**
 * Validates and deduplicates (case-insensitively) an array of member display names.
 */
function normalizeMemberList(rawMembers, { maxLength = 24 } = {}) {
    if (!Array.isArray(rawMembers)) {
        return { error: "Members must be an array." };
    }

    const normalized = [];
    const seen = new Set();

    for (const raw of rawMembers) {
        if (typeof raw !== "string" || !raw.trim()) {
            return { error: "Members must be an array of non-empty names." };
        }

        const clean = raw.trim();
        if (clean.length > maxLength) {
            return { error: `Member name cannot exceed ${maxLength} characters.` };
        }

        const key = clean.toLowerCase();
        if (seen.has(key)) {
            return { error: "Duplicate member names are not allowed." };
        }

        seen.add(key);
        normalized.push(clean);
    }

    return { members: normalized };
}

/**
 * Validates participants belong to the group without duplicates and sum to amountPaise.
 */
function validateExpenseParticipants(groupMembers, amountPaise, participantList) {
    if (!Array.isArray(participantList) || participantList.length === 0) {
        return { error: "At least one participant is required." };
    }

    const normalized = [];
    const seen = new Set();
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
        if (seen.has(key)) {
            return { error: `Duplicate participant "${canonicalId}" is not allowed.` };
        }
        seen.add(key);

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

/**
 * Computes net integer-paise balances for a group's members from expenses and settlements.
 */
function calculateGroupBalancesPaise(members, expenses, settlements) {
    const balances = Object.create(null);
    const canonicalByLower = Object.create(null);

    for (const member of members) {
        balances[member] = 0;
        canonicalByLower[member.trim().toLowerCase()] = member;
    }

    for (const expense of expenses) {
        const payerKey = canonicalByLower[String(expense.paidBy).trim().toLowerCase()];
        const amountPaise = Math.round(Number(expense.amount) * 100);
        if (payerKey) {
            balances[payerKey] += amountPaise;
        }

        for (const participant of expense.participants || []) {
            const memberKey = canonicalByLower[String(participant.memberId).trim().toLowerCase()];
            if (memberKey) {
                balances[memberKey] -= Math.round(Number(participant.shareAmount) * 100);
            }
        }
    }

    for (const settlement of settlements) {
        const fromKey = canonicalByLower[String(settlement.from).trim().toLowerCase()];
        const toKey = canonicalByLower[String(settlement.to).trim().toLowerCase()];
        const amountPaise = Math.round(Number(settlement.amount) * 100);
        if (fromKey) {
            balances[fromKey] += amountPaise;
        }
        if (toKey) {
            balances[toKey] -= amountPaise;
        }
    }

    return balances;
}

/**
 * Returns true if the given member name is referenced in any group expense or settlement.
 */
async function memberHasFinancialRecords(groupId, memberName) {
    const target = memberName.trim().toLowerCase();
    const idStr = String(groupId);

    const [expenses, settlements] = await Promise.all([
        Expense.find({ groupId: idStr }).select("paidBy participants.memberId").lean(),
        Settlement.find({ groupId: idStr }).select("from to").lean()
    ]);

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
