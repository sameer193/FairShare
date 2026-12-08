const jwt = require("jsonwebtoken");

const ISSUER = "fairshare-api-v2";

const AUDIENCE = "fairshare-client-v2";


// Validate the signing secret
function validateSecret(secret) {

    if (
        typeof secret !== "string" ||
        Buffer.byteLength(secret, "utf8") < 32
    ) {
        throw new Error(
            "JWT_ACCESS_SECRET must contain at least 32 bytes."
        );
    }
}


// Generate a short-lived access token
function generateAccessToken(
    userId,
    familyId,
    secret = process.env.JWT_ACCESS_SECRET
) {

    validateSecret(secret);

    return jwt.sign(
        {
            sid: String(familyId),
            type: "access"
        },

        secret,

        {
            algorithm: "HS256",
            subject: String(userId),
            issuer: ISSUER,
            audience: AUDIENCE,
            expiresIn: "15m"
        }
    );
}


// Verify an access token
function verifyAccessToken(
    token,
    secret = process.env.JWT_ACCESS_SECRET
) {

    validateSecret(secret);

    const decoded = jwt.verify(token, secret, {

        algorithms: ["HS256"],

        issuer: ISSUER,

        audience: AUDIENCE
    });

    if (
        decoded.type !== "access" ||
        !/^[a-f0-9]{24}$/i.test(decoded.sub || "") ||
        !/^[a-f0-9]{24}$/i.test(decoded.sid || "")
    ) {
        throw new Error("Invalid access token.");
    }

    return decoded;
}


module.exports = {
    generateAccessToken,
    verifyAccessToken
};