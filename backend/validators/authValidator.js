const AppError = require("../utils/AppError");


// Validate and normalize an email address
function validateEmail(email) {

    if (typeof email !== "string") {
        throw new AppError("Email is required.", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
        normalizedEmail.length > 254 ||
        !emailPattern.test(normalizedEmail)
    ) {
        throw new AppError("Enter a valid email address.", 400);
    }

    return normalizedEmail;
}


// Validate registration data
function validateRegistration(body = {}) {

    const { name, email, password } = body || {};

    if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        name.trim().length > 50
    ) {
        throw new AppError(
            "Name must contain 2 to 50 characters.",
            400
        );
    }

    const normalizedEmail = validateEmail(email);

    if (
        typeof password !== "string" ||
        [...password].length < 15
    ) {
        throw new AppError(
            "Password must contain at least 15 characters.",
            400
        );
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
        throw new AppError(
            "Password cannot exceed 72 bytes.",
            400
        );
    }

    return {
        name: name.trim(),
        email: normalizedEmail,
        password: password
    };
}


// Validate login data
function validateLogin(body = {}) {

    const { email, password } = body || {};

    const normalizedEmail = validateEmail(email);

    if (
        typeof password !== "string" ||
        password.length === 0 ||
        Buffer.byteLength(password, "utf8") > 72
    ) {
        throw new AppError(
            "Invalid email or password.",
            401
        );
    }

    return {
        email: normalizedEmail,
        password: password
    };
}


module.exports = {
    validateEmail,
    validateRegistration,
    validateLogin
};