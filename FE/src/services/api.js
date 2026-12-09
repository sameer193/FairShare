
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        "Content-Type": "application/json"
    }
});

// Automatically attach JWT to API requests
api.interceptors.request.use((config) => {

    const token = localStorage.getItem("fairshare_token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Clear stale session in localStorage if a protected request returns 401
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const url = error.config?.url || "";
        const isAuthEndpoint = url.includes("/auth/login") || url.includes("/auth/register");

        if (error.response?.status === 401 && !isAuthEndpoint) {
            localStorage.removeItem("fairshare_user");
            localStorage.removeItem("fairshare_token");
            if (window.location.pathname !== "/login") {
                window.location.href = "/login";
            }
        }

        return Promise.reject(error);
    }
);

export default api;
