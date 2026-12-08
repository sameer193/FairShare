const AppError = require("../utils/AppError");


// Trusted frontend origins for local development
const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
];


function protectCookieRequest(req, res, next) {

    const origin = req.get("Origin");


    // Reject requests from untrusted browser origins
    if (origin && !allowedOrigins.includes(origin)) {

        return next(
            new AppError("Untrusted request origin.", 403)
        );
    }


    // Require a custom header for cookie-based requests
    if (req.get("X-FairShare-Client") !== "web") {

        return next(
            new AppError("Invalid authentication request.", 403)
        );
    }


    next();
}


module.exports = protectCookieRequest;