import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import "../styles/login.css";

function AuthPage() {
    const { login, register } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const isRegister = location.pathname === "/register";
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [newEmail, setNewEmail] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loginError, setLoginError] = useState("");
    const [registerError, setRegisterError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleLogin(e) {
        e.preventDefault();
        setLoginError("");
        setLoading(true);
        try {
            await login(email, password);
            navigate("/dashboard", { replace: true });
        } catch (err) {
            setLoginError(err.response?.data?.message || "Unable to log in.");
        } finally { setLoading(false); }
    }

    async function handleRegister(e) {
        e.preventDefault();
        setRegisterError("");
        if (newPassword.length < 8 || newPassword !== confirmPassword) {
            setRegisterError("Use at least 8 characters and matching passwords.");
            return;
        }
        setLoading(true);
        try {
            await register(name.trim(), newEmail, newPassword);
            setEmail(newEmail);
            setPassword("");
            setNewPassword("");
            setConfirmPassword("");
            navigate("/login");
        } catch (err) {
            setRegisterError(err.response?.data?.message || "Registration failed.");
        } finally { setLoading(false); }
    }

    return (
        <div className="original-auth">
            <div className={isRegister ? "container active" : "container"}>
                <div className="frm-box login">
                    <form onSubmit={handleLogin}>
                        <h1>Welcome back</h1>
                        <p>Log in to see your groups and settle up.</p>
                        <div className="in-box"><input type="email" placeholder="Email" aria-label="Email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /><i className="bx bxs-user" /></div>
                        <div className="in-box"><input type="password" placeholder="Password" aria-label="Password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /><i className="bx bxs-lock-alt" /></div>
                        <div className={`field-error${loginError ? " show" : ""}`} role="alert">{loginError}</div>
                        <button type="submit" className="btn" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
                        <p><Link to="/">Back to FairShare home</Link></p>
                    </form>
                </div>
                <div className="frm-box register">
                    <form onSubmit={handleRegister}>
                        <h1>Create your account</h1>
                        <p>Start sharing expenses fairly with your group.</p>
                        <div className="in-box"><input type="text" placeholder="Full name" aria-label="Full name" autoComplete="name" maxLength={50} required value={name} onChange={e => setName(e.target.value)} /><i className="bx bxs-user" /></div>
                        <div className="in-box"><input type="email" placeholder="Email" aria-label="Registration email" autoComplete="email" required value={newEmail} onChange={e => setNewEmail(e.target.value)} /><i className="bx bxs-envelope" /></div>
                        <div className="in-box"><input type="password" placeholder="Password (min 8 characters)" aria-label="New password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={e => setNewPassword(e.target.value)} /><i className="bx bxs-lock-alt" /></div>
                        <div className="in-box"><input type="password" placeholder="Confirm password" aria-label="Confirm password" autoComplete="new-password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} /><i className="bx bxs-lock-alt" /></div>
                        <div className={`field-error${registerError ? " show" : ""}`} role="alert">{registerError}</div>
                        <button type="submit" className="btn" disabled={loading}>{loading ? "Creating..." : "Register"}</button>
                    </form>
                </div>
                <div className="toggle-box">
                    <div className="toggle-panel toggle-left">
                        <div className="brand-lockup"><span className="brand-mark">F</span><span>Fair<span>Share</span></span></div>
                        <p className="panel-kicker">LESS AWKWARD MATH. MORE GOOD TIMES.</p>
                        <h2>Good times together.<br /><span>Fair expenses, always.</span></h2>
                        <p>Track shared costs, see who owes whom, and make settling up feel simple.</p>
                        <div className="settlement-preview" aria-label="Illustrative sample settlement">
                            <div className="settlement-preview-head"><span>Weekend getaway</span><span className="sample-tag">EXAMPLE</span></div>
                            <div className="settlement-preview-row"><span>Total shared expenses</span><strong>₹900.00</strong></div>
                            <div className="settlement-preview-row"><span>Equal share per person</span><strong>₹300.00</strong></div>
                            <div className="settlement-preview-row"><span>Suggested transfers</span><strong>2 simple payments</strong></div>
                        </div>
                        <div className="panel-proof"><i className="bx bx-check-circle" aria-hidden="true" /><span>Clear balances. Fewer calculations.</span></div>
                        <button type="button" className="btn register-btn" onClick={() => navigate("/register")}>Create account <span aria-hidden="true">→</span></button>
                    </div>
                    <div className="toggle-panel toggle-right">
                        <div className="brand-lockup"><span className="brand-mark">F</span><span>Fair<span>Share</span></span></div>
                        <p className="panel-kicker">YOUR GROUP. YOUR EXPENSES. IN SYNC.</p>
                        <h2>Good to see you <span>again.</span></h2>
                        <p>Your shared expenses and group balances are ready when you are.</p>
                        <div className="panel-proof"><i className="bx bx-check-circle" aria-hidden="true" /><span>Pick up where your group left off.</span></div>
                        <button type="button" className="btn login-btn" onClick={() => navigate("/login")}>Back to login <span aria-hidden="true">→</span></button>
                    </div>
                </div>
            </div>
        </div>
    );
}
export default AuthPage;
