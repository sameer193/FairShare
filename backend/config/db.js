
const mongoose = require("mongoose");

const {
    MONGO_URL,
    MONGO_DB_NAME
} = require("./env");

const connectDB = async () => {

    const options = {};

    if (MONGO_DB_NAME) {
        options.dbName = MONGO_DB_NAME;
    }

    await mongoose.connect(MONGO_URL, options);

    console.log("MongoDB connected successfully");
    console.log(`Database: ${mongoose.connection.name}`);
};

module.exports = connectDB;
