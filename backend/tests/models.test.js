
const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

const User = require("../models/User");
const Group = require("../models/Group");
const Member = require("../models/Member");


// Test 1: User email normalization

test("User email should be lowercase", async () => {

    const user = new User({
        name: "Test User",
        email: "TEST@EXAMPLE.COM",
        password: "sample-password"
    });

    await user.validate();

    assert.equal(user.email, "test@example.com");
});


// Test 2: Password should not appear in JSON

test("User JSON should hide password", () => {

    const user = new User({
        name: "Test User",
        email: "test@example.com",
        password: "sample-password"
    });

    const result = user.toJSON();

    assert.equal(result.password, undefined);
});


// Test 3: Default group settings

test("Group should have default currency INR", async () => {

    const group = new Group({
        name: "Test Group",
        createdBy: new mongoose.Types.ObjectId()
    });

    await group.validate();

    assert.equal(group.currency, "INR");
    assert.equal(group.category, "other");
    assert.equal(group.archivedAt, null);
});


// Test 4: Guest member validation

test("Guest member should not require a user account", async () => {

    const member = new Member({
        groupId: new mongoose.Types.ObjectId(),
        name: "Guest User",
        addedBy: new mongoose.Types.ObjectId()
    });

    await member.validate();

    assert.equal(member.userId, null);
    assert.equal(member.role, "member");
});


// Test 5: Administrator must have an account

test("Admin must have a user ID", async () => {

    const member = new Member({
        groupId: new mongoose.Types.ObjectId(),
        name: "Test Admin",
        role: "admin",
        addedBy: new mongoose.Types.ObjectId()
    });

    await assert.rejects(
        () => member.validate(),
        /userId/
    );
});


// Test 6: Invalid member roles must be rejected

test("Invalid member role should be rejected", async () => {

    const member = new Member({
        groupId: new mongoose.Types.ObjectId(),
        name: "Test Member",
        role: "invalid",
        addedBy: new mongoose.Types.ObjectId()
    });

    await assert.rejects(
        () => member.validate(),
        /role/
    );
});
