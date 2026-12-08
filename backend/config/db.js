const mongoose = require("mongoose");

const connectDB = async () => {
    try {

        const options = {};

        if (process.env.MONGO_DB_NAME) {
            options.dbName = process.env.MONGO_DB_NAME;
        }

        await mongoose.connect(
            process.env.MONGO_URL,
            options
        );

        console.log("MongoDB Atlas connected successfully");
        console.log("Database:", mongoose.connection.name);

    } catch (error) {

        console.error(
            "MongoDB connection failed:",
            error.message
        );

        process.exit(1);
    }
};

module.exports = connectDB;