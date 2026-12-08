
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { Wallet } from "lucide-react";

function Register() {

    const { register } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {

            await register(name, email, password);

            navigate("/login");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Registration failed."
            );

        } finally {

            setLoading(false);
        }
    };

    const inputStyle =
        "w-full border border-slate-300 rounded-lg p-3 outline-none focus:border-emerald-600";

    return (
        <div className="min-h-screen flex items-center justify-center p-5">

            <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-lg p-8">

                <div className="flex items-center gap-3 mb-6">
                    <Wallet className="text-emerald-700" size={30} />
                    <h1 className="text-2xl font-bold">FairShare</h1>
                </div>

                <h2 className="text-3xl font-bold mb-2">
                    Create your account
                </h2>

                <p className="text-slate-500 mb-6">
                    Start sharing expenses smarter.
                </p>

                {error && (
                    <p className="bg-red-50 text-red-700 rounded-lg p-3 mb-4">
                        {error}
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">

                    <input
                        type="text"
                        placeholder="Full name"
                        aria-label="Full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={50}
                        required
                        className={inputStyle}
                    />

                    <input
                        type="email"
                        placeholder="Email address"
                        aria-label="Email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className={inputStyle}
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        aria-label="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={8}
                        autoComplete="new-password"
                        required
                        className={inputStyle}
                    />

                    <input
                        type="password"
                        placeholder="Confirm password"
                        aria-label="Confirm password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                        required
                        className={inputStyle}
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-lg p-3 disabled:opacity-50"
                    >
                        {loading ? "Creating account..." : "Create account"}
                    </button>

                </form>

                <p className="text-center mt-6 text-slate-500">
                    Already have an account?{" "}

                    <Link to="/login"
                        className="text-emerald-700 font-semibold">
                        Log in
                    </Link>
                </p>

            </div>
        </div>
    );
}

export default Register;
