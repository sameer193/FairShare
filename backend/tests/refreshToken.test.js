
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const crypto = require("node:crypto");

require("dotenv").config();

const User = require("../models/User");
const AuthSession = require("../models/AuthSession");

const {
    registerUser,
    loginUser,
    refreshSession
} = require("../services/authService");

const {
    hashToken,
    generateSecureToken
} = require("../utils/tokens");

const {
    verifyAccessToken
} = require("../utils/accessTokens");


// Integration tests must be explicitly enabled
const enabled =
    process.env.RUN_AUTH_INTEGRATION === "1";

const options = {
    skip: !enabled
};

const TEST_DATABASE = "fairshare_auth_test";

const email =
    `refresh-${crypto.randomUUID()}@example.com`;

const password = "RefreshTestPassword123";

let userId;


// Connect to a separate test database
if (enabled) {

    before(async () => {

        process.env.JWT_ACCESS_SECRET =
            crypto.randomBytes(64).toString("hex");


        await mongoose.connect(

            process.env.MONGO_URL,

            {
                dbName: TEST_DATABASE,
                autoIndex: false
            }
        );


        if (mongoose.connection.name !== TEST_DATABASE) {

            throw new Error("Incorrect test database.");
        }


        await User.createIndexes();

        await AuthSession.createIndexes();


        await registerUser({

            name: "Refresh Test",

            email: email,

            password: password
        });


        const user = await User.findOne({ email });

        userId = user._id;
    });


    // Remove only records created by this test run
    after(async () => {

        try {

            if (
                mongoose.connection.name === TEST_DATABASE &&
                userId
            ) {

                await AuthSession.deleteMany({
                    userId: userId
                });

                await User.deleteOne({
                    _id: userId
                });
            }

        } finally {

            await mongoose.disconnect();
        }
    });
}


// Create an independent login session
async function createLogin() {

    return await loginUser(

        {
            email: email,
            password: password
        },

        "Integration Test"
    );
}


// Find a session by its refresh token
async function findSession(token) {

    return await AuthSession.findOne({

        refreshTokenHash: hashToken(token)
    });
}


// Test 1
test(
    "Refresh should rotate the token without extending session expiry",

    options,

    async () => {

        const login = await createLogin();

        const oldSession = await findSession(
            login.refreshToken
        );

        const refreshed = await refreshSession(
            login.refreshToken
        );

        assert.notEqual(
            refreshed.refreshToken,
            login.refreshToken
        );

        const updatedOldSession = await findSession(
            login.refreshToken
        );

        const newSession = await findSession(
            refreshed.refreshToken
        );


        assert.ok(updatedOldSession.usedAt);

        assert.equal(newSession.isActive(), true);

        assert.equal(
            String(newSession.familyId),
            String(oldSession.familyId)
        );

        assert.equal(
            newSession.expiresAt.getTime(),
            oldSession.expiresAt.getTime()
        );


        const decoded = verifyAccessToken(
            refreshed.accessToken
        );

        assert.equal(
            decoded.sub,
            String(userId)
        );

        assert.equal(
            decoded.sid,
            String(newSession.familyId)
        );
    }
);


// Test 2
test(
    "Reusing an old token should revoke only its session family",

    options,

    async () => {

        const login = await createLogin();

        const anotherLogin = await createLogin();

        const refreshed = await refreshSession(
            login.refreshToken
        );


        await assert.rejects(

            () => refreshSession(login.refreshToken),

            { statusCode: 401 }
        );


        const revokedSession = await findSession(
            refreshed.refreshToken
        );

        const independentSession = await findSession(
            anotherLogin.refreshToken
        );


        assert.ok(revokedSession.revokedAt);

        assert.equal(
            independentSession.isActive(),
            true
        );


        await assert.rejects(

            () => refreshSession(refreshed.refreshToken),

            { statusCode: 401 }
        );
    }
);


// Test 3
test(
    "Missing or unknown refresh tokens should be rejected",

    options,

    async () => {

        await assert.rejects(

            () => refreshSession(undefined),

            { statusCode: 401 }
        );

        await assert.rejects(

            () => refreshSession(generateSecureToken()),

            { statusCode: 401 }
        );
    }
);


// Test 4
test(
    "Expired refresh token should be rejected",

    options,

    async () => {

        const login = await createLogin();

        await AuthSession.updateOne(

            {
                refreshTokenHash:
                    hashToken(login.refreshToken)
            },

            {
                expiresAt: new Date(Date.now() - 1000)
            }
        );


        await assert.rejects(

            () => refreshSession(login.refreshToken),

            { statusCode: 401 }
        );
    }
);


// Test 5
test(
    "Revoked refresh token should be rejected",

    options,

    async () => {

        const login = await createLogin();

        await AuthSession.updateOne(

            {
                refreshTokenHash:
                    hashToken(login.refreshToken)
            },

            {
                revokedAt: new Date()
            }
        );


        await assert.rejects(

            () => refreshSession(login.refreshToken),

            { statusCode: 401 }
        );
    }
);


// Test 6
test(
    "Concurrent reuse should not leave an active token in the compromised family",

    options,

    async () => {

        const login = await createLogin();

        const original = await findSession(
            login.refreshToken
        );


        const results = await Promise.allSettled([

            refreshSession(login.refreshToken),

            refreshSession(login.refreshToken)
        ]);


        const successful = results.filter(

            result => result.status === "fulfilled"
        );

        const rejected = results.filter(

            result => result.status === "rejected"
        );


        assert.equal(successful.length, 1);

        assert.equal(rejected.length, 1);

        assert.equal(
            rejected[0].reason.statusCode,
            401
        );


        const activeSessions =
            await AuthSession.countDocuments({

                familyId: original.familyId,

                usedAt: null,

                revokedAt: null,

                expiresAt: { $gt: new Date() }
            });


        assert.equal(activeSessions, 0);
    }
);
