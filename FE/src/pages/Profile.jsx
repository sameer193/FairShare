import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import "../styles/profile.css";

function Profile() {
    const { user, logout } = useAuth();
    const displayName = user?.name?.trim() || "FairShare User";
    const initial = displayName.charAt(0).toUpperCase() || "U";
    return (
        <div className="original-profile"><main className="page">
            <header className="profile-hero"><div className="page-head"><span className="eyebrow">YOUR FAIRSHARE ACCOUNT</span><h1>Your profile</h1><p>Manage your account details and keep your shared-expense life in view.</p></div></header>
            <div className="profile-layout">
                <section className="card profile-card" aria-labelledby="profile-name">
                    <div className="profile-card-top"><div className="profile-avatar" aria-hidden="true">{initial}</div><div className="profile-identity"><h2 id="profile-name">{displayName}</h2><p>{user?.email || ""}</p><span className="profile-status">Account active in this browser</span></div></div>
                    <div className="details-list"><div className="detail-row"><span className="detail-label">Email address</span><span className="detail-value break-all">{user?.email || "Not available"}</span></div><div className="detail-row"><span className="detail-label">Member since</span><span className="detail-value">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN") : "Not available"}</span></div><div className="detail-row"><span className="detail-label">Account storage</span><span className="detail-value">MongoDB Atlas</span></div></div>
                    <div className="profile-actions"><Link className="primary-action" to="/dashboard">Go to dashboard <span aria-hidden="true">→</span></Link><button className="logout-action" type="button" onClick={logout}>Log out</button></div>
                </section>
                <aside className="side-column"><section className="card side-card"><h3>Good to have you here.</h3><p>FairShare helps your group track shared expenses, understand balances, and simplify who owes whom.</p><Link className="side-link" to="/dashboard">View your dashboard <span aria-hidden="true">→</span></Link></section><section className="card side-card"><h3>Your account</h3><p>Your account is stored on the backend. This browser keeps your login session.</p><div className="privacy-note"><span className="privacy-icon" aria-hidden="true">✓</span><span>Log out when using a shared computer.</span></div></section></aside>
            </div>
        </main></div>
    );
}
export default Profile;
