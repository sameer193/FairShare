
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const AuthSession = require("../models/AuthSession");

const AppError = require("../utils/AppError");

const {
    createTokenPair,
    hashToken
} = require("../utils/tokens");

const {
    generateAccessToken
} = require("../utils/accessTokens");


const BCRYPT_ROUNDS = 12;

const SESSION_DURATION =
    7 * 24 * 60 * 60 * 1000;


// Used to reduce login timing differences
// when an email does not exist.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
    "not-a-real-user-password",
    BCRYPT_ROUNDS
);


// Return only safe user information
function getPublicUser(user) {

    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email
    };
}


// Register a new user
async function registerUser(data) {

    const existingUser = await User.findOne({
        email: data.email
    });

    if (existingUser) {

        return;
    }

    const hashedPassword = await bcrypt.hash(
        data.password,
        BCRYPT_ROUNDS
    );

    try {

        await User.create({

            name: data.name,

            email: data.email,

            password: hashedPassword
        });

    } catch (error) {

        // Handle simultaneous registration requests
        // for the same email.
        if (error.code === 11000) {
            return;
        }

        throw error;
    }
}


// Create a new login session
async function createSession(user, userAgent) {

    const familyId = new mongoose.Types.ObjectId();

    const tokenPair = createTokenPair();

    const expiresAt = new Date(
        Date.now() + SESSION_DURATION
    );

    const accessToken = generateAccessToken(
        user._id,
        familyId
    );

    await AuthSession.create({

        userId: user._id,

        familyId: familyId,

        refreshTokenHash: tokenPair.tokenHash,

        expiresAt: expiresAt,

        userAgent: String(userAgent || "").slice(0, 500)
    });

    return {
        accessToken: accessToken,
        refreshToken: tokenPair.token,
        expiresAt: expiresAt,
        user: getPublicUser(user)
    };
}


// Authenticate an existing user
async function loginUser(data, userAgent) {

    const user = await User.findOne({

        email: data.email

    }).select("+password");


    const passwordHash = user
        ? user.password
        : DUMMY_PASSWORD_HASH;


    const passwordMatches = await bcrypt.compare(

        data.password,

        passwordHash
    );


    if (!user || !passwordMatches) {

        throw new AppError(
            "Invalid email or password.",
            401
        );
    }


    return await createSession(
        user,
        userAgent
    );
}


// Refresh an existing authentication session
async function refreshSession(refreshToken) {

    let tokenHash;

    // Step 1: Validate and hash the received token
    try {

        tokenHash = hashToken(refreshToken);

    } catch {

        throw new AppError(
            "Invalid or expired session.",
            401
        );
    }


    // Step 2: Perform rotation inside a database transaction
    const result = await mongoose.connection.transaction(

        async (session) => {

            const now = new Date();


            // Find the existing refresh token
            const oldSession = await AuthSession.findOne({

                refreshTokenHash: tokenHash

            }).session(session);


            // Reject missing, expired or revoked tokens
            if (
                !oldSession ||
                oldSession.expiresAt <= now ||
                oldSession.revokedAt
            ) {

                return { success: false };
            }


            // Step 3: Detect refresh token reuse
            if (oldSession.usedAt) {

                await AuthSession.updateMany(

                    {
                        familyId: oldSession.familyId,
                        userId: oldSession.userId,
                        revokedAt: null
                    },

                    {
                        $set: {
                            revokedAt: now
                        }
                    },

                    { session }
                );

                return { success: false };
            }


            // Step 4: Verify that the user still exists
            const user = await User.findById(

                oldSession.userId

            ).session(session);


            if (!user) {

                await AuthSession.updateMany(

                    {
                        familyId: oldSession.familyId,
                        userId: oldSession.userId,
                        revokedAt: null
                    },

                    {
                        $set: {
                            revokedAt: now
                        }
                    },

                    { session }
                );

                return { success: false };
            }


            // Step 5: Generate replacement tokens
            const tokenPair = createTokenPair();

            const accessToken = generateAccessToken(

                user._id,

                oldSession.familyId
            );


            // Step 6: Mark the old refresh token as used
            oldSession.usedAt = now;

            await oldSession.save({ session });


            // Step 7: Store the replacement refresh token
            await AuthSession.create(

                [
                    {
                        userId: oldSession.userId,

                        familyId: oldSession.familyId,

                        refreshTokenHash: tokenPair.tokenHash,

                        expiresAt: oldSession.expiresAt,

                        userAgent: oldSession.userAgent
                    }
                ],

                { session }
            );


            return {

                success: true,

                accessToken: accessToken,

                refreshToken: tokenPair.token,

                expiresAt: oldSession.expiresAt,

                user: getPublicUser(user)
            };
        }
    );


    // Throw only after the transaction has completed
    if (!result.success) {

        throw new AppError(
            "Invalid or expired session.",
            401
        );
    }


    return result;
}


module.exports = {
    registerUser,
    loginUser,
    refreshSession
};
