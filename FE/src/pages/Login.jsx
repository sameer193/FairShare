
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wallet } from "lucide-react";
import { useAuth } from "../context/useAuth";

function Login() {

    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");
        setLoading(true);

        try {

            await login(email, password);

            navigate("/dashboard", { replace: true });

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Unable to log in. Please try again."
            );

        } finally {

            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-5">

            <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-lg p-8">

                <div className="flex items-center gap-3 mb-8">
                    <div className="bg-emerald-700 text-white p-3 rounded-xl">
                        <Wallet size={26} />
                    </div>

                    <h1 className="text-2xl font-bold">
                        FairShare
                    </h1>
                </div>

                <h2 className="text-3xl font-bold mb-2">
                    Welcome back
                </h2>

                <p className="text-slate-500 mb-8">
                    Log in to manage your shared expenses.
                </p>

                {error && (
                    <p className="bg-red-50 text-red-700 p-3 rounded-lg mb-4">
                        {error}
                    </p>
                )}

                <form onSubmit={handleSubmit}
                    className="space-y-5">

                    <div>
                        <label htmlFor="email"
                            className="block font-medium mb-2">
                            Email address
                        </label>

                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            autoComplete="email"
                            required
                            className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:border-emerald-600"
                        />
                    </div>

                    <div>
                        <label htmlFor="password"
                            className="block font-medium mb-2">
                            Password
                        </label>

                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            required
                            className="w-full border border-slate-300 rounded-lg p-3 outline-none focus:border-emerald-600"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg p-3 disabled:opacity-50"
                    >
                        {loading ? "Logging in..." : "Log in"}
                    </button>

                </form>

                <p className="text-center mt-6 text-slate-500">
                    Don't have an account?{" "}

                    <Link
                        to="/register"
                        className="text-emerald-700 font-semibold"
                    >
                        Register
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default Login;
