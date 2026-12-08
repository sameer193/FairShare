const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

const Invitation = require("../models/Invitation");


// Create a valid invitation for testing
function createInvitation() {

    return new Invitation({

        groupId: new mongoose.Types.ObjectId(),

        invitedBy: new mongoose.Types.ObjectId(),

        email: "KARAN@example.com",

        tokenHash: "a".repeat(64),

        expiresAt: new Date(
            Date.now() + 24 * 60 * 60 * 1000
        )
    });
}


// Test 1
test("Invitation should have pending status by default", async () => {

    const invitation = createInvitation();

    await invitation.validate();

    assert.equal(invitation.status, "pending");
});


// Test 2
test("Invitation email should be lowercase", () => {

    const invitation = createInvitation();

    assert.equal(invitation.email, "karan@example.com");
});


// Test 3
test("Invitation JSON should hide token hash", () => {

    const invitation = createInvitation();

    const result = invitation.toJSON();

    assert.equal(result.tokenHash, undefined);
});


// Test 4
test("Expired invitation should not be available", () => {

    const invitation = createInvitation();

    invitation.expiresAt = new Date(
        Date.now() - 1000
    );

    assert.equal(invitation.isExpired(), true);

    assert.equal(invitation.isAvailable(), false);
});


// Test 5
test("Revoked invitation should not be available", () => {

    const invitation = createInvitation();

    invitation.status = "revoked";

    assert.equal(invitation.isAvailable(), false);
});


// Test 6
test("Accepted invitation must have acceptance details", async () => {

    const invitation = createInvitation();

    invitation.status = "accepted";

    await assert.rejects(

        () => invitation.validate(),

        /acceptedBy/
    );
});


// Test 7
test("Valid accepted invitation should pass validation", async () => {

    const invitation = createInvitation();

    invitation.status = "accepted";

    invitation.acceptedBy =
        new mongoose.Types.ObjectId();

    invitation.acceptedAt = new Date();

    await invitation.validate();

    assert.equal(invitation.isAvailable(), false);
});


// Test 8
test("Invalid token hash should be rejected", async () => {

    const invitation = createInvitation();

    invitation.tokenHash = "invalid-token";

    await assert.rejects(

        () => invitation.validate(),

        /tokenHash/
    );
});