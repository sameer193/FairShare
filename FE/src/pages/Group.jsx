import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import api from "../services/api";
import { calculateBalances, formatMoney } from "../utils/calculations";
import "../styles/group.css";

function Group() {
    const { group } = useOutletContext();
    const navigate = useNavigate();
    const [expenses, setExpenses] = useState([]);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    useEffect(() => {
        let active = true;
        async function fetchData() {
            try {
                const exp = await api.get("/expenses", { params: { groupId: group._id } });
                const pay = await api.get("/settlements", { params: { groupId: group._id } });
                if (active) { setExpenses(exp.data.data); setPayments(pay.data.data); }
            } catch (err) { if (active) setError(err.response?.data?.message || err.message); }
            finally { if (active) setLoading(false); }
        }
        fetchData();
        return () => { active = false; };
    }, [group._id]);
    let total = 0, outstanding = 0, calculationError = "";
    for (const expense of expenses) total += Math.round(expense.amount * 100);
    try {
        const balances = calculateBalances(group.members, expenses, payments);
        for (const name in balances) if (balances[name] > 0) outstanding += balances[name];
    } catch (err) { calculationError = err.message; }
    const stats = [["Members", group.members.length], ["Expenses", expenses.length], ["Total spending", formatMoney(total / 100)], ["Outstanding", formatMoney(outstanding / 100)]];
    const tiles = [["members", "👥", "Members", "Add or remove people in this group"], ["expense", "🧾", "Add expense", "Log a bill and split it"], ["ledger", "📒", "Ledger", "See every expense logged so far"], ["balances", "⚖️", "Balances", "Who's owed, who owes"], ["settlement", "🤝", "Settlement", "Suggested payments to clear group balances"]];
    async function deleteGroup() {
        if (!window.confirm("Delete this group?")) return;
        setSaving(true); setError("");
        try {
            const exp = await api.get("/expenses", { params: { groupId: group._id } });
            const pay = await api.get("/settlements", { params: { groupId: group._id } });
            if (exp.data.data.length || pay.data.data.length) throw new Error("Cannot delete a group containing financial records.");
            await api.delete(`/groups/${group._id}`);
            navigate("/dashboard");
        } catch (err) { setError(err.response?.data?.message || err.message); }
        finally { setSaving(false); }
    }
    return (
        <div className="original-group"><main className="page group-hub-page">
            <section className="group-hub-hero"><span className="group-hub-kicker">YOUR GROUP WORKSPACE</span><h1>{group.name}</h1><p>{group.description || "Manage this group's shared expenses."}</p></section>
            <p className="group-hub-stats-label">Group at a glance</p>
            {(error || calculationError) && <p className="error-msg show">{error || calculationError}</p>}
            <div className="stat-grid group-hub-stats">{stats.map(([label, value]) => <div className="stat" key={label}><b>{loading || calculationError ? "—" : value}</b><small>{label}</small></div>)}</div>
            <section className="card group-hub-card"><h2>Explore your group</h2><div className="hub-grid">{tiles.map(([path, icon, title, text]) => <Link key={path} className="hub-tile" to={path}><span className="h-icon" aria-hidden="true">{icon}</span><b>{title}</b><span>{text}</span></Link>)}</div></section>
            <section className="card group-hub-card"><h2>Group members</h2><div className="chip-list">{group.members.map(name => <span className="chip" key={name}><span className="avatar">{name.charAt(0).toUpperCase()}</span>{name}</span>)}</div></section>
            <section className="card group-hub-card danger-card"><h2>Danger zone</h2><p className="hint-line">Only groups without expenses or payments can be deleted.</p><button className="btn-danger-sm" disabled={saving || loading} onClick={deleteGroup}>Delete this group</button></section>
        </main></div>
    );
}
export default Group;
