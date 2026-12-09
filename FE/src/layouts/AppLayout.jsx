import { Link, Outlet, useMatch } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import "../styles/original-app.css";

function AppLayout() {
    const { user } = useAuth();
    const match = useMatch("/groups/:groupId/*");
    const groupId = match?.params.groupId;
    const links = [
        ["", "Group hub"], ["/members", "Members"],
        ["/expense", "Add expense"], ["/ledger", "Ledger"],
        ["/balances", "Balances"], ["/settlement", "Settlement"]
    ];
    return (
        <div className="original-app min-h-screen">
            <header id="navbar">
                <div className="navbar-inner">
                    <Link className="brand-mini" to="/dashboard">Fair<span>Share</span></Link>
                    <nav className="nav-links">
                        <Link className="nav-link" to="/dashboard">Dashboard</Link>
                        {groupId && links.map(([path, label]) => (
                            <Link key={path} className="nav-link" to={`/groups/${groupId}${path}`}>{label}</Link>
                        ))}
                    </nav>
                    <Link to="/profile" className="avatar-link" style={{ background: "#2fa37c" }} aria-label="My profile">{(user?.name?.trim() || "U").charAt(0).toUpperCase()}</Link>
                </div>
            </header>
            <Outlet />
        </div>
    );
}
export default AppLayout;
