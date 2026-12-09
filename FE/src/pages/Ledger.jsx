import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import api from "../services/api";
import { formatMoney } from "../utils/calculations";
import "../styles/ledger.css";

function ExpenseCard({ expense, groupId, onDelete, disabled }) {
    return (
        <div className="expense">
            <div className="desc">{expense.description}</div><div className="amt">{formatMoney(expense.amount)}</div>
            <div className="del"><Link className="btn-ghost" to={`/groups/${groupId}/expense/${expense._id}`}>Edit</Link> <button className="btn-danger-sm" disabled={disabled} onClick={() => onDelete(expense._id)}>Delete</button></div>
            <div className="meta">{expense.paidBy} paid · {new Date(expense.createdAt).toLocaleDateString("en-IN")} <span className="mode">{expense.splitType}</span><span className="who">Split among {expense.participants.length} members</span>
                <details><summary>Individual shares</summary>{expense.participants.map(participant => <p key={participant.memberId}>{participant.memberId}: {formatMoney(participant.shareAmount)}</p>)}</details>
            </div>
        </div>
    );
}
function Ledger() {
    const { group } = useOutletContext();
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");
    useEffect(() => {
        let active = true;
        api.get("/expenses", { params: { groupId: group._id } }).then(response => {
            if (active) setExpenses(response.data.data);
        }).catch(err => { if (active) setError(err.response?.data?.message || "Failed to load expenses."); })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, [group._id]);
    async function deleteExpense(id) {
        if (!window.confirm("Delete this expense? This will change the group balances.")) return;
        setDeleting(true); setError("");
        try { await api.delete(`/expenses/${id}`); setExpenses(expenses.filter(expense => expense._id !== id)); }
        catch (err) { setError(err.response?.data?.message || "Failed to delete expense."); }
        finally { setDeleting(false); }
    }
    let total = 0;
    for (const expense of expenses) total += Math.round(expense.amount * 100);
    const newest = expenses.length ? new Date(expenses[0].createdAt).toLocaleDateString("en-IN") : "—";
    return (
        <div className="original-ledger"><main className="page ledger-page">
            <section className="ledger-hero"><span className="ledger-kicker">GROUP EXPENSE HISTORY</span><h1>Expense ledger</h1><p>Every bill logged for this group, with the most recent expenses first.</p></section>
            <div className="ledger-summary"><div className="ledger-summary-item"><span>Recorded bills</span><strong>{expenses.length}</strong></div><div className="ledger-summary-item"><span>Total recorded</span><strong>{formatMoney(total / 100)}</strong></div><div className="ledger-summary-item"><span>Newest entry</span><strong>{newest}</strong></div></div>
            <Link className="btn-primary-inline" to={`/groups/${group._id}/expense`}>Add expense</Link><p className={`error-msg${error ? " show" : ""}`}>{error}</p>
            <section className="card ledger-list-card"><div className="ledger">{loading ? <p>Loading expenses...</p> : expenses.length === 0 ? <div className="empty-state"><b>No expenses recorded</b>Add your first expense to get started.</div> : expenses.map(expense => <ExpenseCard key={expense._id} expense={expense} groupId={group._id} onDelete={deleteExpense} disabled={deleting} />)}</div></section>
        </main></div>
    );
}
export default Ledger;
