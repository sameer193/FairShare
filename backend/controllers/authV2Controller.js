const authService = require("../services/authService");

const {
    validateRegistration,
    validateLogin
} = require("../validators/authValidator");


// Register a user
async function register(req, res, next) {

    try {

        const data = validateRegistration(req.body);

        await authService.registerUser(data);

        res.status(202).json({

            success: true,

            message: "Registration request processed."
        });

    } catch (error) {

        next(error);
    }
}


// Log in a user
async function login(req, res, next) {

    try {

        const data = validateLogin(req.body);

        const session = await authService.loginUser(

            data,

            req.get("User-Agent")
        );


        // Store the refresh token in a cookie
        res.cookie(
            "fairshare_refresh",

            session.refreshToken,

            {
                httpOnly: true,

                secure: process.env.NODE_ENV === "production",

                sameSite: "strict",

                expires: session.expiresAt,

                path: "/api/v2/auth"
            }
        );


        res.status(200).json({

            success: true,

            message: "Login successful.",

            data: {

                accessToken: session.accessToken,

                user: session.user
            }
        });

    } catch (error) {

        next(error);
    }
}

// Generate a replacement access and refresh token
async function refresh(req, res, next) {

    const cookieOptions = {

        httpOnly: true,

        secure: process.env.NODE_ENV === "production",

        sameSite: "strict",

        path: "/api/v2/auth"
    };


    try {

        const refreshToken =
            req.cookies?.fairshare_refresh;


        const session = await authService.refreshSession(
            refreshToken
        );


        // Replace the old refresh token cookie
        res.cookie(

            "fairshare_refresh",

            session.refreshToken,

            {
                ...cookieOptions,
                expires: session.expiresAt
            }
        );


        res.status(200).json({

            success: true,

            message: "Session refreshed successfully.",

            data: {

                accessToken: session.accessToken,

                user: session.user
            }
        });

    } catch (error) {

        // Remove invalid session cookies
        if (error.statusCode === 401) {

            res.clearCookie(

                "fairshare_refresh",

                cookieOptions
            );
        }

        next(error);
    }
}

module.exports = {
    register,
    login,
    refresh
};
