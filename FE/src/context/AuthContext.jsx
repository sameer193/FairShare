import { useState } from "react";
import { AuthContext } from "./useAuth";
import api from "../services/api";

export function AuthProvider({ children }) {

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(
                localStorage.getItem("fairshare_user")
            );
        } catch {
            return null;
        }
    });

    const [token, setToken] = useState(
        localStorage.getItem("fairshare_token")
    );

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

