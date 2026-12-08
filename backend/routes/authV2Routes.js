const express = require("express");

const cookieParser = require("cookie-parser");

const protectCookieRequest =
    require("../middleware/authOrigin");


const {
    register,
    login,
    refresh
} = require("../controllers/authV2Controller");


const router = express.Router();


// Parse authentication cookies
router.use(cookieParser());


// Prevent caching authentication responses
router.use((req, res, next) => {

    res.set("Cache-Control", "no-store");

    next();
});


// Authentication APIs
router.post("/register", register);

router.post("/login", login);

router.post(
    "/refresh",
    protectCookieRequest,
    refresh
);


module.exports = router;