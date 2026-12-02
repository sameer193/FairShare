
const { PORT, NODE_ENV } = require("./config/env");

const mongoose = require("mongoose");
const app = require("./app");
const connectDB = require("./config/db");

let server;
let isShuttingDown = false;

const shutdown = async (signal) => {

    if (isShuttingDown) {
        return;
    }

    isShuttingDown = true;

    console.log(`${signal} received. Shutting down...`);

    const timeout = setTimeout(() => {
        console.error("Shutdown timed out");
        process.exit(1);
    }, 10000);

    try {
        if (server) {
            await new Promise((resolve, reject) => {
                server.close(error => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve();
                    }
                });
            });
        }

        await mongoose.disconnect();

        console.log("MongoDB connection closed");
        console.log("Server stopped successfully");

        clearTimeout(timeout);
        process.exit(0);

    } catch (error) {
        console.error("Shutdown error:", error.message);

        clearTimeout(timeout);
        process.exit(1);
    }
};

const startServer = async () => {
    try {
        await connectDB();

        server = app.listen(PORT, () => {
            console.log("------------------------------");
            console.log("FairShare Backend v2.0.0");
            console.log(`Environment: ${NODE_ENV}`);
            console.log(`Port: ${PORT}`);
            console.log(`Server: http://localhost:${PORT}`);
            console.log("------------------------------");
        });

        server.on("error", error => {
            console.error("Server error:", error.message);
            process.exit(1);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
