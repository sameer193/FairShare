const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

const AuthSession = require("../models/AuthSession");


// Create a valid session for testing
function createSession() {

    return new AuthSession({

        userId: new mongoose.Types.ObjectId(),

        familyId: new mongoose.Types.ObjectId(),

        refreshTokenHash: "a".repeat(64),

        expiresAt: new Date(
            Date.now() + 60 * 60 * 1000
        ),

        userAgent: "Test Browser"
    });
}


// Test 1
test("Valid authentication session should pass validation", async () => {

    const session = createSession();

    await session.validate();

    assert.equal(session.isActive(), true);
});


// Test 2
test("Expired session should not be active", () => {

    const session = createSession();

    session.expiresAt = new Date(
        Date.now() - 1000
    );

    assert.equal(session.isExpired(), true);

    assert.equal(session.isActive(), false);
});


// Test 3
test("Revoked session should not be active", () => {

    const session = createSession();

    session.revokedAt = new Date();

    assert.equal(session.isActive(), false);
});


// Test 4
test("Used refresh token should not be active", () => {

    const session = createSession();

    session.usedAt = new Date();

    assert.equal(session.isActive(), false);
});


// Test 5
test("Session JSON should hide refresh token hash", () => {

    const session = createSession();

    const result = session.toJSON();

    assert.equal(
        result.refreshTokenHash,
        undefined
    );
});


// Test 6
test("Session must belong to a user", async () => {

    const session = createSession();

    session.userId = null;

    await assert.rejects(

        () => session.validate(),

        /userId/
    );
});


// Test 7
test("Session must have a token family", async () => {

    const session = createSession();

    session.familyId = null;

    await assert.rejects(

        () => session.validate(),

        /familyId/
    );
});


// Test 8
test("Invalid refresh token hash should be rejected", async () => {

    const session = createSession();

    session.refreshTokenHash = "invalid-hash";

    await assert.rejects(

        () => session.validate(),

        /refreshTokenHash/
    );
});