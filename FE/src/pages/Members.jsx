import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import api from "../services/api";
import "../styles/members.css";

function Members() {
    const { group, setGroup } = useOutletContext();
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    async function fetchGroup() {
        const response = await api.get(`/groups/${group._id}`);
        setGroup(response.data.data);
    }
    async function addMember(e) {
        e.preventDefault(); setError(""); setSuccess("");
        const names = name.split(",").map(item => item.trim()).filter(Boolean);
        const existing = group.members.map(member => member.toLowerCase());
        const newNames = [];
        for (const member of names) {
            if (member.length > 24) { setError("Name cannot exceed 24 characters."); return; }
            if (!existing.includes(member.toLowerCase())) { newNames.push(member); existing.push(member.toLowerCase()); }
        }
        if (!newNames.length) { setError("Enter at least one new member name."); return; }
        setLoading(true);
        try {
            for (const member of newNames) await api.post("/members", { groupId: group._id, name: member });
            setName(""); setSuccess("Members added successfully.");
        } catch (err) { setError(err.response?.data?.message || "Failed to add members."); }
        finally {
            try { await fetchGroup(); } catch { setError("Could not refresh members. Reload the page."); }
            setLoading(false);
        }
    }
    async function removeMember(member) {
        if (!window.confirm(`Remove ${member} from this group?`)) return;
        setError(""); setSuccess(""); setLoading(true);
        try {
            const expenses = await api.get("/expenses", { params: { groupId: group._id } });
            for (const expense of expenses.data.data) {
                if (expense.paidBy === member) throw new Error("This member has existing expenses.");
                for (const participant of expense.participants) if (participant.memberId === member) throw new Error("This member is part of an expense.");
            }
            const settlements = await api.get("/settlements", { params: { groupId: group._id } });
            for (const payment of settlements.data.data) if (payment.from === member || payment.to === member) throw new Error("This member has payment records.");
            await api.delete(`/members/${encodeURIComponent(member)}`, { data: { groupId: group._id, name: member } });
            await fetchGroup(); setSuccess("Member removed successfully.");
        } catch (err) { setError(err.response?.data?.message || err.message); }
        finally { setLoading(false); }
    }
    return (
        <div className="original-members"><main className="page members-page">
            <section className="members-hero"><span className="members-kicker">YOUR GROUP PEOPLE</span><h1>Members</h1><p>Keep the people in your group organized. Add members before recording shared expenses.</p></section>
            <div className="members-layout">
                <section className="card members-card"><div className="members-card-head"><span className="members-icon" aria-hidden="true">＋</span><div><h2>Add members</h2><p>Add one name or several names separated by commas.</p></div></div>
                    <form className="members-add-row" onSubmit={addMember}><input id="member-name" placeholder="e.g. Aarav, Priya, Kabir" aria-label="Member names" value={name} onChange={e => setName(e.target.value)} required /><button className="btn-ghost" id="btn-add-member" disabled={loading}>Add members</button></form>
                    <p className="members-description">Duplicate names are skipped automatically.</p><div className={`error-msg${error ? " show" : ""}`} role="alert">{error}</div>{success && <p style={{ color: "var(--green)" }}>{success}</p>}
                    <div className="members-tip"><strong>Tip:</strong> Members with existing expenses or payments can't be removed until their financial history is resolved.</div>
                </section>
                <section className="card members-card"><div className="members-list-heading"><div><h2>Current members ({group.members.length})</h2><p>Everyone who can be included in this group's expenses.</p></div><span className="members-count-label">GROUP LIST</span></div>
                    <div className="chip-list">{group.members.length === 0 && <p>No members yet.</p>}{group.members.map(member => <span className="chip" key={member}><span className="avatar">{member.charAt(0).toUpperCase()}</span>{member}<button type="button" disabled={loading} aria-label={`Remove ${member}`} onClick={() => removeMember(member)}>×</button></span>)}</div>
                </section>
            </div>
        </main></div>
    );
}
export default Members;
