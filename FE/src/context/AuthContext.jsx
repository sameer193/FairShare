import { useEffect, useState } from "react";
import { AuthContext } from "./useAuth";
import api from "../services/api";

function isTokenActive(token) {
    if (typeof token !== "string" || !token || token === "undefined" || token === "null") {
        return false;
    }

    const parts = token.split(".");
    if (parts.length !== 3) {
        return true;
    }

    try {
        const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const payload = JSON.parse(atob(base64));
        if (typeof payload.exp === "number") {
            return payload.exp * 1000 > Date.now();
        }
    } catch {
        return false;
    }

    return true;
}

function readStoredAuth() {
    try {
        const rawUser = JSON.parse(localStorage.getItem("fairshare_user"));
        const rawToken = localStorage.getItem("fairshare_token");

        if (
            rawUser &&
            typeof rawUser === "object" &&
            typeof rawUser.name === "string" &&
            typeof rawUser.email === "string" &&
            isTokenActive(rawToken)
        ) {
            return { user: rawUser, token: rawToken };
        }
    } catch {
        // Ignore corrupt localStorage entries below
    }

    localStorage.removeItem("fairshare_user");
    localStorage.removeItem("fairshare_token");
    return { user: null, token: null };
}

export function AuthProvider({ children }) {

    const initialAuth = readStoredAuth();
    const [user, setUser] = useState(initialAuth.user);
    const [token, setToken] = useState(initialAuth.token);

    useEffect(() => {
        const handleUnauthorized = () => {
            setUser(null);
            setToken(null);
        };

        window.addEventListener("fairshare:unauthorized", handleUnauthorized);
        return () => window.removeEventListener("fairshare:unauthorized", handleUnauthorized);
    }, []);

    const login = async (email, password) => {

        const response = await api.post("/auth/login", {
            email,
            password
        });

        const loggedInUser = response.data.data;
        const authToken = response.data.token;

        localStorage.setItem(
            "fairshare_user",
            JSON.stringify(loggedInUser)
        );

        localStorage.setItem(
            "fairshare_token",
            authToken
        );

        setUser(loggedInUser);
        setToken(authToken);

        return loggedInUser;
    };

    const register = async (name, email, password) => {

        const response = await api.post("/auth/register", {
            name,
            email,
            password
        });

        return response.data;
    };

    const logout = () => {

        localStorage.removeItem("fairshare_user");
        localStorage.removeItem("fairshare_token");

        setUser(null);
        setToken(null);
    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            login,
            register,
            logout,
            isAuthenticated: Boolean(user && token)
        }}>
            {children}
        </AuthContext.Provider>
    );
}

