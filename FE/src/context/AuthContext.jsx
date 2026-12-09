import { useState } from "react";
import { AuthContext } from "./useAuth";
import api from "../services/api";

function readStoredAuth() {
    try {
        const rawUser = JSON.parse(localStorage.getItem("fairshare_user"));
        const rawToken = localStorage.getItem("fairshare_token");

        if (
            rawUser &&
            typeof rawUser.name === "string" &&
            typeof rawUser.email === "string" &&
            rawToken &&
            rawToken !== "undefined" &&
            rawToken !== "null"
        ) {
            return { user: rawUser, token: rawToken };
        }
    } catch {
        // Ignore invalid localStorage data and reset session below
    }

    localStorage.removeItem("fairshare_user");
    localStorage.removeItem("fairshare_token");
    return { user: null, token: null };
}

export function AuthProvider({ children }) {

    const initialAuth = readStoredAuth();
    const [user, setUser] = useState(initialAuth.user);
    const [token, setToken] = useState(initialAuth.token);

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

