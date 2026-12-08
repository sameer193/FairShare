
require("dotenv").config();

const PORT = Number(process.env.PORT || 5000);
const MONGO_URL = process.env.MONGO_URL;
const MONGO_DB_NAME = process.env.MONGO_DB_NAME;
const JWT_SECRET = process.env.JWT_SECRET;
const NODE_ENV = process.env.NODE_ENV || "development";

const CLIENT_URLS = (
    process.env.CLIENT_URLS || ""
)
    .split(",")
    .map(url => url.trim())
    .filter(url => url !== "");

if (!MONGO_URL) {
    throw new Error("MONGO_URL is missing in the .env file");
}

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in the .env file");
}

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error("Invalid PORT number");
}

if (NODE_ENV === "production" && CLIENT_URLS.length === 0) {
    throw new Error("CLIENT_URLS is required in production");
}

module.exports = {
    PORT,
    MONGO_URL,
    MONGO_DB_NAME,
    JWT_SECRET,
    NODE_ENV,
    CLIENT_URLS
};
