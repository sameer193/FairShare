const express = require("express");

const {
    register,
    login
} = require("../controllers/authV2Controller");

const router = express.Router();


// Authentication responses should not be cached
router.use((req, res, next) => {

    res.set("Cache-Control", "no-store");

    next();
});


// Authentication routes
router.post("/register", register);

router.post("/login", login);


module.exports = router;