import { useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import GroupCard from "../components/GroupCard";
import api from "../services/api";
import { calculateBalances, optimizeSettlement, formatMoney } from "../utils/calculations";
import "../styles/dashboard.css";

async function loadGroups() {
    const [groupsResponse, expensesResponse] = await Promise.all([
        api.get("/groups"),
        api.get("/expenses")
    ]);
    const groups = groupsResponse.data.data;
    const allExpenses = expensesResponse.data.data;

    const expensesByGroup = new Map();
    for (const expense of allExpenses) {
        const key = String(expense.groupId);
        if (!expensesByGroup.has(key)) expensesByGroup.set(key, []);
        expensesByGroup.get(key).push(expense);
    }

    const settlementResponses = await Promise.all(
        groups.map(group => api.get("/settlements", { params: { groupId: group._id } }))
    );

    let warning = "";
    groups.forEach((group, index) => {
        const expenses = expensesByGroup.get(String(group._id)) || [];
        const payments = settlementResponses[index].data.data;
        let total = 0;
        for (const expense of expenses) total += Math.round(expense.amount * 100);
        group.spending = total / 100;
        group.expenseCount = expenses.length;
        try {
            group.transferCount = optimizeSettlement(calculateBalances(group.members, expenses, payments)).length;
        } catch (err) {
            group.transferCount = 0;
            if (!warning) warning = `Some balance details for "${group.name}" could not be calculated: ${err.message}`;
        }
    });

    return { groups, warning };
}

function Dashboard() {
    const { user } = useAuth();
    const [groups, setGroups] = useState([]);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        loadGroups().then(({ groups: data, warning }) => {
            if (active) {
                setGroups(data);
                if (warning) setError(warning);
            }
        })
            .catch(err => { if (active) setError(err.response?.data?.message || err.message); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, []);

    async function createGroup(e) {
        e.preventDefault(); setError("");
        if (!name.trim()) { setError("Enter a group name."); return; }
        setSaving(true);
        try {
            await api.post("/groups", { name: name.trim(), description: description.trim() });
            setName(""); setDescription("");
            const { groups: nextGroups, warning } = await loadGroups();
            setGroups(nextGroups);
            if (warning) setError(warning);
        } catch (err) { setError(err.response?.data?.message || err.message); }
        finally { setSaving(false); }
    }

    async function deleteGroup(id) {
        if (!window.confirm("Delete this group?")) return;
        setSaving(true); setError("");
        try {
            const expenses = await api.get("/expenses", { params: { groupId: id } });
            const payments = await api.get("/settlements", { params: { groupId: id } });
            if (expenses.data.data.length || payments.data.data.length) throw new Error("Cannot delete a group containing financial records.");
            await api.delete(`/groups/${id}`);
            const { groups: nextGroups, warning } = await loadGroups();
            setGroups(nextGroups);
            if (warning) setError(warning);
        } catch (err) { setError(err.response?.data?.message || err.message); }
        finally { setSaving(false); }
    }

    let spent = 0, expenseCount = 0, transfers = 0;
    for (const group of groups) {
        spent += group.spending; expenseCount += group.expenseCount; transfers += group.transferCount;
    }
    const stats = [["Total spent", formatMoney(spent)], ["Your groups", groups.length], ["Expenses", expenseCount], ["Settle-up transfers", transfers]];

    return (
        <div className="original-dashboard">
            <main className="page dashboard-page">
                <section className="dashboard-hero">
                    <div className="dashboard-hero-copy"><p className="dashboard-kicker">Your FairShare overview</p><div className="page-head"><h1>Hi {user?.name || "there"} — here's where your money stands.</h1><p>Your groups, shared expenses, and settlement activity — all in one place.</p></div></div>
                    <div className="dashboard-hero-note">SHARED CLEARLY. SETTLED FAIRLY.</div>
                </section>
                <p className="dashboard-section-label">At a glance</p>
                <div className="stat-grid dashboard-stat-grid">{stats.map(([label, value]) => <div className="stat" key={label}><b>{loading ? "—" : value}</b><small>{label}</small></div>)}</div>
                <div className="dashboard-lower-grid">
                    <section className="card dashboard-create-card">
                        <p className="dashboard-kicker">Get started</p><h2>Create a new group</h2><p className="dashboard-card-intro">Planning a trip, sharing a flat, or splitting a dinner? Start your group here.</p>
                        <form onSubmit={createGroup}><div className="row"><input id="group-name" type="text" placeholder="e.g. Goa Trip" maxLength={40} aria-label="New group name" required value={name} onChange={e => setName(e.target.value)} /><button className="btn-primary-inline" id="btn-create-group" disabled={saving}>Create group</button></div><label htmlFor="group-description">Description (optional)</label><input id="group-description" value={description} onChange={e => setDescription(e.target.value)} placeholder="What is this group for?" /></form>
                        <div className={`error-msg${error ? " show" : ""}`} role="alert">{error}</div>
                    </section>
                    <section className="card dashboard-groups-card">
                        <div className="dashboard-groups-heading"><div><h2>Your groups</h2><p>Open a group to see expenses and balances.</p></div><span className="dashboard-count-label">YOUR SPACE</span></div>
                        <div className="group-grid">{loading ? <p>Loading groups...</p> : groups.length === 0 ? <div className="empty-state"><b>No groups yet</b>Create your first group above to start splitting bills.</div> : groups.map(group => <GroupCard key={group._id} group={group} onDelete={deleteGroup} disabled={saving} />)}</div>
                    </section>
                </div>
            </main>
        </div>
    );
}
export default Dashboard;
