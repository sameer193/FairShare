
const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const {
    validateRegistration,
    validateLogin
} = require("../validators/authValidator");

const {
    generateAccessToken,
    verifyAccessToken
} = require("../utils/accessTokens");


// Test data
const TEST_SECRET = "a".repeat(64);

const USER_ID = "6753abcd1234567890123456";

const FAMILY_ID = "6753abcd1234567890123457";


function createRegistration() {

    return {
        name: " Sameer Bansal ",
        email: " SAMEER@example.com ",
        password: "TestPassword12345"
    };
}


// Test 1
test("Registration should normalize name and email", () => {

    const result = validateRegistration(
        createRegistration()
    );

    assert.equal(result.name, "Sameer Bansal");

    assert.equal(result.email, "sameer@example.com");
});


// Test 2
test("Short registration password should be rejected", () => {

    const data = createRegistration();

    data.password = "short123";

    assert.throws(

        () => validateRegistration(data),

        /15 characters/
    );
});


// Test 3
test("Password exceeding bcrypt byte limit should be rejected", () => {

    const data = createRegistration();

    data.password = "😀".repeat(20);

    assert.throws(

        () => validateRegistration(data),

        /72 bytes/
    );
});


// Test 4
test("Invalid email should be rejected", () => {

    const data = createRegistration();

    data.email = "invalid-email";

    assert.throws(

        () => validateRegistration(data),

        /valid email/
    );
});


// Test 5
test("Password spaces should not be removed", () => {

    const data = createRegistration();

    data.password = " MySecurePassword123 ";

    const result = validateRegistration(data);

    assert.equal(result.password, data.password);
});


// Test 6
test("Login should support existing shorter passwords", () => {

    const result = validateLogin({

        email: "SAMEER@example.com",

        password: "oldpass123"
    });

    assert.equal(result.email, "sameer@example.com");

    assert.equal(result.password, "oldpass123");
});


// Test 7
test("Access token should contain correct user and family IDs", () => {

    const token = generateAccessToken(

        USER_ID,

        FAMILY_ID,

        TEST_SECRET
    );

    const decoded = verifyAccessToken(

        token,

        TEST_SECRET
    );

    assert.equal(decoded.sub, USER_ID);

    assert.equal(decoded.sid, FAMILY_ID);

    assert.equal(decoded.type, "access");

    assert.equal(decoded.exp - decoded.iat, 900);
});


// Test 8
test("Access token signed with another secret should be rejected", () => {

    const token = generateAccessToken(

        USER_ID,

        FAMILY_ID,

        TEST_SECRET
    );

    assert.throws(

        () => verifyAccessToken(token, "b".repeat(64)),

        /invalid signature/
    );
});


// Test 9
test("Expired access token should be rejected", () => {

    const token = jwt.sign(

        {
            sid: FAMILY_ID,
            type: "access"
        },

        TEST_SECRET,

        {
            algorithm: "HS256",
            subject: USER_ID,
            issuer: "fairshare-api-v2",
            audience: "fairshare-client-v2",
            expiresIn: -1
        }
    );

    assert.throws(

        () => verifyAccessToken(token, TEST_SECRET),

        /jwt expired/
    );
});


// Test 10
test("Access token with incorrect audience should be rejected", () => {

    const token = jwt.sign(

        {
            sid: FAMILY_ID,
            type: "access"
        },

        TEST_SECRET,

        {
            algorithm: "HS256",
            subject: USER_ID,
            issuer: "fairshare-api-v2",
            audience: "another-application",
            expiresIn: "15m"
        }
    );

    assert.throws(

        () => verifyAccessToken(token, TEST_SECRET),

        /audience invalid/
    );
});

