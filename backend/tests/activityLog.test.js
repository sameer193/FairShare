const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

const ActivityLog = require("../models/ActivityLog");


// Create a valid activity log for testing
function createActivityLog() {

    return new ActivityLog({

        groupId: new mongoose.Types.ObjectId(),

        actorId: new mongoose.Types.ObjectId(),

        action: "expense_created",

        targetType: "expense",

        targetId: new mongoose.Types.ObjectId(),

        description: "Karan added Hotel Booking."
    });
}


// Test 1
test("Valid activity log should pass validation", async () => {

    const activity = createActivityLog();

    await activity.validate();

    assert.equal(activity.action, "expense_created");
});


// Test 2
test("Invalid activity action should be rejected", async () => {

    const activity = createActivityLog();

    activity.action = "unknown_action";

    await assert.rejects(

        () => activity.validate(),

        /action/
    );
});


// Test 3
test("Activity log must have an actor", async () => {

    const activity = createActivityLog();

    activity.actorId = null;

    await assert.rejects(

        () => activity.validate(),

        /actorId/
    );
});


// Test 4
test("Invalid target type should be rejected", async () => {

    const activity = createActivityLog();

    activity.targetType = "unknown";

    await assert.rejects(

        () => activity.validate(),

        /targetType/
    );
});


// Test 5
test("Activity description should be required", async () => {

    const activity = createActivityLog();

    activity.description = "";

    await assert.rejects(

        () => activity.validate(),

        /description/
    );
});