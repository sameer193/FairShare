import { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router-dom";
import api from "../services/api";
import { calculateShares } from "../utils/calculations";
import "../styles/expense.css";

function ExpenseForm({ group, oldExpense }) {
    const navigate = useNavigate();
    const [description, setDescription] = useState(oldExpense ? oldExpense.description : "");
    const [amount, setAmount] = useState(oldExpense ? String(oldExpense.amount) : "");
    const [paidBy, setPaidBy] = useState(
        oldExpense
            ? (group.members.includes(oldExpense.paidBy) ? oldExpense.paidBy : "")
            : (group.members[0] || "")
    );
    const [splitType, setSplitType] = useState(oldExpense && oldExpense.splitType !== "equal" ? "exact" : "equal");
    const [members, setMembers] = useState(() => {
        const list = [];
        for (const name of group.members) {
            const participant = oldExpense ? oldExpense.participants.find(item => item.memberId === name) : null;
            list.push({ name, selected: oldExpense ? Boolean(participant) : true, value: participant ? String(participant.shareAmount) : "" });
        }
        return list;
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    function toggleMember(index) {
        const updated = [...members]; updated[index] = { ...updated[index], selected: !updated[index].selected }; setMembers(updated);
    }
    function updateShare(index, value) {
        const updated = [...members]; updated[index] = { ...updated[index], value }; setMembers(updated);
    }
    async function handleSubmit(e) {
        e.preventDefault(); setError(""); setLoading(true);
        try {
            if (!description.trim()) throw new Error("Enter an expense description.");
            if (!group.members.includes(paidBy)) throw new Error("Please select a valid payer.");
            const participants = calculateShares(amount, splitType, members.filter(member => member.selected));
            const data = { groupId: group._id, description: description.trim(), amount: Number(amount), paidBy, splitType, participants };
            if (oldExpense) await api.put(`/expenses/${oldExpense._id}`, data);
            else await api.post("/expenses", data);
            navigate(`/groups/${group._id}/ledger`);
        } catch (err) { setError(err.response?.data?.message || err.message); }
        finally { setLoading(false); }
    }
    if (group.members.length < 2) return <main className="page"><p>Add at least two members before adding expenses.</p><Link to={`/groups/${group._id}/members`}>Manage members</Link></main>;
    return (
        <div className="original-expense"><main className="page expense-page">
            <section className="expense-hero"><span className="expense-kicker">GROUP EXPENSES</span><h1>{oldExpense ? "Edit an expense" : "Add an expense"}</h1><p>Capture the bill, choose who paid, and split the cost fairly across your group.</p></section>
            <div className="expense-layout">
                <section className="expense-form-card"><div className="expense-card-heading"><span className="expense-heading-icon" aria-hidden="true">₹</span><div><h2>Expense details</h2><p>Enter the bill information and choose how everyone shares it.</p></div></div>
                    <form id="expense-form" onSubmit={handleSubmit}>
                        <label htmlFor="exp-desc">Description</label><input id="exp-desc" placeholder="e.g. Dinner at Sagar Ratna" maxLength={200} required value={description} onChange={e => setDescription(e.target.value)} />
                        <div className="expense-form-row"><div><label htmlFor="exp-amount">Amount (₹)</label><input id="exp-amount" type="number" step="0.01" min="0.01" placeholder="0.00" required value={amount} onChange={e => setAmount(e.target.value)} /></div><div><label htmlFor="exp-payer">Paid by</label><select id="exp-payer" value={paidBy} onChange={e => setPaidBy(e.target.value)}>{!group.members.includes(paidBy) && <option value="" disabled>Select valid payer</option>}{group.members.map(name => <option key={name}>{name}</option>)}</select></div></div>
                        <span className="expense-section-label">Split among</span><p className="hint-line">Untick anyone who isn't part of this bill.</p><div className="expense-participant-panel"><div className="participant-list" id="participant-list">{members.map((member, index) => <label key={member.name} className="participant-chip"><input type="checkbox" checked={member.selected} onChange={() => toggleMember(index)} />{member.name}</label>)}</div></div>
                        <span className="expense-section-label">Split method</span><div className="segmented" role="group" aria-label="Split method">{[["equal", "Equal"], ["exact", "Exact ₹"], ["percentage", "Percent %"]].map(([type, label]) => <button type="button" key={type} className={type === splitType ? "active" : ""} aria-pressed={type === splitType} onClick={() => setSplitType(type)}>{label}</button>)}</div>
                        {oldExpense?.splitType === "percentage" && <p className="hint-line">Original percentages were not stored; saved shares are loaded as exact amounts.</p>}
                        <div className="split-inputs">{splitType !== "equal" && members.map((member, index) => member.selected && <div key={member.name}><label htmlFor={`share-${index}`}>{member.name}</label><input id={`share-${index}`} type="number" min="0" step="0.01" max={splitType === "percentage" ? 100 : undefined} placeholder={splitType === "exact" ? "Amount (₹)" : "Percentage (%)"} required value={member.value} onChange={e => updateShare(index, e.target.value)} /></div>)}</div>
                        <div className="split-hint">{splitType === "equal" ? "The amount is divided equally." : splitType === "exact" ? "Shares must add up to the expense amount." : "Percentages must add up to 100%."}</div>
                        <div className={`error-msg${error ? " show" : ""}`} role="alert">{error}</div><button className="btn-primary" disabled={loading}>{loading ? "Saving..." : oldExpense ? "Update expense" : "Add expense"}</button><Link className="btn-ghost" to={`/groups/${group._id}/ledger`}>Cancel</Link>
                    </form>
                </section>
                <aside className="expense-side-card"><span className="expense-kicker">QUICK GUIDE</span><h2>Split it your way</h2><p className="expense-side-lead">Choose the method that matches how your group shared the bill.</p>{[["Equal split", "Everyone selected pays the same share, with rounding handled by FairShare."], ["Exact amounts", "Enter each person's share when the bill wasn't divided evenly."], ["Percentage split", "Assign a percentage to each selected person. The total must add up to 100%."]].map(([title, text], index) => <div className="expense-step" key={title}><span className="expense-step-number">0{index + 1}</span><div><strong>{title}</strong><span>{text}</span></div></div>)}<div className="expense-side-note"><strong>Tip:</strong> Check the selected participants and split amounts before saving.</div></aside>
            </div>
        </main></div>
    );
}
function Expense() {
    const { group } = useOutletContext();
    const { expenseId } = useParams();
    const [result, setResult] = useState(null);
    useEffect(() => {
        if (!expenseId) return;
        let active = true;
        async function fetchExpense() {
            try {
                const response = await api.get(`/expenses/${expenseId}`);
                const expense = response.data.data;
                if (expense.groupId !== group._id) throw new Error("Expense does not belong to this group.");
                if (active) setResult({ id: expenseId, expense, error: "" });
            } catch (err) { if (active) setResult({ id: expenseId, expense: null, error: err.response?.data?.message || err.message }); }
        }
        fetchExpense(); return () => { active = false; };
    }, [expenseId, group._id]);
    if (expenseId && (!result || result.id !== expenseId)) return <main className="page">Loading expense...</main>;
    if (expenseId && result.error) return <main className="page"><p className="error-msg show">{result.error}</p></main>;
    return <ExpenseForm key={`${group._id}-${expenseId || "new"}`} group={group} oldExpense={expenseId ? result.expense : null} />;
}
export default Expense;
