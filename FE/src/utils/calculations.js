// Convert rupees into paise to avoid decimal rounding errors.
function toPaise(value) {

    const text = String(value).trim();

    if (!/^\d+(\.\d{1,2})?$/.test(text)) {
        throw new Error("Enter a valid amount with up to two decimal places.");
    }

    const amount = Math.round(Number(text) * 100);

    if (!Number.isSafeInteger(amount) || amount > 1000000000) {
        throw new Error("Amount is too large.");
    }

    return amount;
}


// Calculate individual expense shares.
export function calculateShares(amount, splitType, members) {

    const total = toPaise(amount);

    if (total <= 0) {
        throw new Error("Amount must be greater than zero.");
    }

    if (members.length === 0) {
        throw new Error("Select at least one participant.");
    }

    const participants = [];


    // 1. Equal split
    if (splitType === "equal") {

        const share = Math.floor(total / members.length);
        const remainder = total % members.length;

        for (let i = 0; i < members.length; i++) {

            let memberShare = share;

            if (i < remainder) {
                memberShare++;
            }

            participants.push({
                memberId: members[i].name,
                shareAmount: memberShare / 100
            });
        }
    }


    // 2. Exact split
    else if (splitType === "exact") {

        let sum = 0;

        for (const member of members) {

            const share = toPaise(member.value);

            sum += share;

            participants.push({
                memberId: member.name,
                shareAmount: share / 100
            });
        }

        if (sum !== total) {
            throw new Error(
                "Individual shares must equal the total expense."
            );
        }
    }


    // 3. Percentage split
    else if (splitType === "percentage") {

        let totalPercentage = 0;

        for (const member of members) {

            const percentage = toPaise(member.value);

            if (percentage > 10000) {
                throw new Error("Percentage cannot exceed 100.");
            }

            totalPercentage += percentage;
        }

        if (totalPercentage !== 10000) {
            throw new Error("Percentages must add up to 100%.");
        }

        let runningPercentage = 0;
        let allocated = 0;

        for (const member of members) {

            runningPercentage += toPaise(member.value);

            const target = Math.round(
                total * runningPercentage / 10000
            );

            const share = target - allocated;

            allocated = target;

            participants.push({
                memberId: member.name,
                shareAmount: share / 100
            });
        }
    }

    else {
        throw new Error("Invalid split type.");
    }

    return participants;
}


// Display an amount in Indian currency format.
export function formatMoney(amount) {

    return Number(amount).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

// Calculate the outstanding balance of every member
export function calculateBalances(members, expenses, settlements) {

    const balances = Object.create(null);

    // Step 1: Initially every member has zero balance
    for (const member of members) {
        balances[member] = 0;
    }

    // Step 2: Process all expenses
    for (const expense of expenses) {

        const payer = expense.paidBy;
        const amount = toPaise(expense.amount);

        if (!(payer in balances)) {
            throw new Error("Expense contains an unknown payer.");
        }

        // Add money paid by the payer
        balances[payer] += amount;

        let totalShares = 0;

        // Subtract individual shares
        for (const participant of expense.participants) {

            const name = participant.memberId;
            const share = toPaise(participant.shareAmount);

            if (!(name in balances)) {
                throw new Error("Expense contains an unknown member.");
            }

            balances[name] -= share;
            totalShares += share;
        }

        if (totalShares !== amount) {
            throw new Error("Expense shares do not match the total.");
        }
    }

    // Step 3: Process recorded settlements
    for (const settlement of settlements) {

        const from = settlement.from;
        const to = settlement.to;
        const amount = toPaise(settlement.amount);

        if (!(from in balances) || !(to in balances)) {
            throw new Error("Settlement contains an unknown member.");
        }

        // Reduce the sender's debt
        balances[from] += amount;

        // Reduce the receiver's credit
        balances[to] -= amount;
    }

    return balances;
}


// Generate a settlement plan using the greedy algorithm
export function optimizeSettlement(balances) {

    const debtors = [];
    const creditors = [];
    const transactions = [];

    // Step 1: Separate debtors and creditors
    for (const name in balances) {

        const amount = balances[name];

        if (amount < 0) {

            debtors.push({
                name: name,
                amount: Math.abs(amount)
            });

        } else if (amount > 0) {

            creditors.push({
                name: name,
                amount: amount
            });
        }
    }

    // Step 2: Sort in descending order
    debtors.sort((a, b) => b.amount - a.amount);
    creditors.sort((a, b) => b.amount - a.amount);

    let i = 0;
    let j = 0;

    // Step 3: Match debtors and creditors
    while (i < debtors.length && j < creditors.length) {

        const debtor = debtors[i];
        const creditor = creditors[j];

        const amount = Math.min(
            debtor.amount,
            creditor.amount
        );

        transactions.push({
            from: debtor.name,
            to: creditor.name,
            amount: amount / 100
        });

        // Update remaining debt and credit
        debtor.amount -= amount;
        creditor.amount -= amount;

        // Move to the next settled member
        if (debtor.amount === 0) {
            i++;
        }

        if (creditor.amount === 0) {
            j++;
        }
    }

    return transactions;
}