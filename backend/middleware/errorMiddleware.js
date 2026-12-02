
const AppError = require("../utils/AppError");
const { NODE_ENV } = require("../config/env");

const notFound = (req, res, next) => {
    next(new AppError("API route not found", 404));
};

const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || "Internal server error";

    // Invalid MongoDB ID
    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID";
    }

    // Mongoose validation error
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Invalid input data";
    }

    // Duplicate database value
    if (err.code === 11000) {
        statusCode = 409;
        message = "This record already exists";
    }

    // Invalid JSON
    if (err.type === "entity.parse.failed") {
        statusCode = 400;
        message = "Invalid JSON request";
    }

    if (statusCode >= 500) {
        console.error(err);

        if (NODE_ENV === "production") {
            message = "Internal server error";
        }
    }

    res.status(statusCode).json({
        success: false,
        message: message
    });
};

module.exports = {
    notFound,
    errorHandler
};
