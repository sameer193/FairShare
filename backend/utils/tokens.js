const crypto = require("node:crypto");


// Generate a cryptographically secure random token
function generateSecureToken() {

    return crypto.randomBytes(32).toString("hex");
}


// Convert a token into a SHA-256 hash
function hashToken(token) {

    if (
        typeof token !== "string" ||
        !/^[a-f0-9]{64}$/.test(token)
    ) {
        throw new Error("Invalid token format.");
    }

    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
}


// Generate a token and its corresponding hash
function createTokenPair() {

    const token = generateSecureToken();

    const tokenHash = hashToken(token);

    return {
        token: token,
        tokenHash: tokenHash
    };
}


module.exports = {
    generateSecureToken,
    hashToken,
    createTokenPair
};