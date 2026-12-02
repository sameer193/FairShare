const mongoose = require("mongoose");
const { MONGO_URL } = require("./env");

const connectDB = async () => {
    await mongoose.connect(MONGO_URL);

    console.log("MongoDB connected successfully");
};

module.exports = connectDB;
