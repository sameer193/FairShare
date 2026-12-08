const test = require("node:test");
const assert = require("node:assert/strict");

const {
    generateSecureToken,
    hashToken,
    createTokenPair
} = require("../utils/tokens");


// Test 1
test("Secure token should contain 64 hexadecimal characters", () => {

    const token = generateSecureToken();

    assert.match(
        token,
        /^[a-f0-9]{64}$/
    );
});


// Test 2
test("Generated tokens should be different", () => {

    const firstToken = generateSecureToken();

    const secondToken = generateSecureToken();

    assert.notEqual(
        firstToken,
        secondToken
    );
});


// Test 3
test("Token hash should contain 64 hexadecimal characters", () => {

    const token = generateSecureToken();

    const tokenHash = hashToken(token);

    assert.match(
        tokenHash,
        /^[a-f0-9]{64}$/
    );
});


// Test 4
test("Same token should generate the same hash", () => {

    const token = generateSecureToken();

    const firstHash = hashToken(token);

    const secondHash = hashToken(token);

    assert.equal(
        firstHash,
        secondHash
    );
});


// Test 5
test("Token pair should contain matching token and hash", () => {

    const result = createTokenPair();

    assert.equal(
        hashToken(result.token),
        result.tokenHash
    );

    assert.notEqual(
        result.token,
        result.tokenHash
    );
});


// Test 6
test("Invalid token should be rejected", () => {

    assert.throws(

        () => hashToken(""),

        /Invalid token format/
    );

    assert.throws(

        () => hashToken(null),

        /Invalid token format/
    );
});