
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const AuthSession = require("../models/AuthSession");

const AppError = require("../utils/AppError");

const { createTokenPair } = require("../utils/tokens");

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


module.exports = {
    registerUser,
    loginUser
};

