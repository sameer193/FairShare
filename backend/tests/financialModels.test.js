
const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

const Expense = require("../models/ExpenseV2");
const Settlement = require("../models/SettlementV2");

const newId = () => new mongoose.Types.ObjectId();


// Create valid sample expense
const createExpense = () => {

    const member1 = newId();
    const member2 = newId();
    const member3 = newId();

    return new Expense({
        groupId: newId(),
        createdBy: newId(),
        description: "Restaurant dinner",
        amountPaise: 150000,
        category: "food",
        splitType: "equal",

        payers: [
            {
                memberId: member1,
                amountPaise: 100000
            },
            {
                memberId: member2,
                amountPaise: 50000
            }
        ],

        shares: [
            {
                memberId: member1,
                amountPaise: 50000
            },
            {
                memberId: member2,
                amountPaise: 50000
            },
            {
                memberId: member3,
                amountPaise: 50000
            }
        ]
    });
};


// Create valid sample settlement
const createSettlement = () => {

    return new Settlement({
        groupId: newId(),
        createdBy: newId(),
        fromMemberId: newId(),
        toMemberId: newId(),
        amountPaise: 50000,
        method: "upi"
    });
};


// Test 1
test("Expense should support multiple payers", async () => {

    const expense = createExpense();

    await expense.validate();

    assert.equal(expense.payers.length, 2);
    assert.equal(expense.amountPaise, 150000);
});


// Test 2
test("Payer total must equal expense amount", async () => {

    const expense = createExpense();

    expense.payers[0].amountPaise = 100;

    await assert.rejects(
        () => expense.validate(),
        /payers/
    );
});


// Test 3
test("Share total must equal expense amount", async () => {

    const expense = createExpense();

    expense.shares[0].amountPaise = 100;

    await assert.rejects(
        () => expense.validate(),
        /shares/
    );
});


// Test 4
test("Fractional paise should be rejected", async () => {

    const expense = createExpense();

    expense.amountPaise = 150000.5;

    await assert.rejects(
        () => expense.validate(),
        /amountPaise/
    );
});


// Test 5
test("Duplicate participants should be rejected", async () => {

    const expense = createExpense();

    expense.shares[1].memberId =
        expense.shares[0].memberId;

    await assert.rejects(
        () => expense.validate(),
        /Duplicate members/
    );
});


// Test 6
test("Negative share amounts should be rejected", async () => {

    const expense = createExpense();

    expense.shares[0].amountPaise = -100;

    await assert.rejects(
        () => expense.validate(),
        /shares/
    );
});


// Test 7
test("Ratio split type should be supported", async () => {

    const expense = createExpense();

    expense.splitType = "ratio";

    await expense.validate();

    assert.equal(expense.splitType, "ratio");
});


// Test 8
test("Valid UPI settlement should be accepted", async () => {

    const settlement = createSettlement();

    await settlement.validate();

    assert.equal(settlement.method, "upi");
});


// Test 9
test("Member cannot settle with themselves", async () => {

    const settlement = createSettlement();

    settlement.toMemberId =
        settlement.fromMemberId;

    await assert.rejects(
        () => settlement.validate(),
        /toMemberId/
    );
});


// Test 10
test("Zero settlement amount should be rejected", async () => {

    const settlement = createSettlement();

    settlement.amountPaise = 0;

    await assert.rejects(
        () => settlement.validate(),
        /amountPaise/
    );
});
