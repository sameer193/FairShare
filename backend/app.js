
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoose = require("mongoose");

const { NODE_ENV, CLIENT_URLS } = require("./config/env");

const expenseRoutes = require("./routes/expenseRoutes");
const groupRoutes = require("./routes/groupRoutes");
const memberRoutes = require("./routes/memberRoutes");
const authRoutes = require("./routes/authRoutes");
const settlementRoutes = require("./routes/settlementRoutes");
const authV2Routes = require("./routes/authV2Routes");

const protect = require("./middleware/authMiddleware");
const AppError = require("./utils/AppError");

const {
    notFound,
    errorHandler
} = require("./middleware/errorMiddleware");

const {
    apiLimiter,
    authLimiter
} = require("./middleware/rateLimiter");

const app = express();

// Security headers
app.use(helmet());

app.disable("x-powered-by");

// Request logging
if (NODE_ENV === "development") {
    app.use(morgan("dev"));
} else {
    app.use(morgan("combined"));
}

// CORS configuration
app.use(cors({
    origin: (origin, callback) => {

        // Allow tools like Thunder Client and Postman
        if (!origin) {
            return callback(null, true);
        }

        if (CLIENT_URLS.includes(origin)) {
            return callback(null, true);
        }

        return callback(
            new AppError("Origin not allowed by CORS", 403)
        );
    },

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Rate limiting
app.use("/api", apiLimiter);

// Request body parser
app.use(express.json({ limit: "100kb" }));

// Health check
app.get("/api/health", (req, res) => {

    const databaseConnected = mongoose.connection.readyState === 1;

    res.status(databaseConnected ? 200 : 503).json({
        success: databaseConnected,
        message: databaseConnected
            ? "FairShare backend is running!"
            : "Database is unavailable",
        database: databaseConnected
            ? "connected"
            : "disconnected",
        version: "2.0.0"
    });
});

// Authentication routes
app.use("/api/auth", authLimiter, authRoutes);

// FairShare 2.0 authentication routes
// Development only until security testing is complete.

if (require("./config/env").NODE_ENV === "development") {

    app.use(
        "/api/v2/auth",
        authLimiter,
        authV2Routes
    );
}

// Protected routes
app.use("/api/groups", protect, groupRoutes);
app.use("/api/members", protect, memberRoutes);
app.use("/api/expenses", protect, expenseRoutes);
app.use("/api/settlements", protect, settlementRoutes);

// Authentication test
app.get("/api/protected-test", protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Authentication successful!",
        userId: req.user.userId
    });
});

// Error handling - always at the end
app.use(notFound);
app.use(errorHandler);

module.exports = app;
