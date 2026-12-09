import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import api from "../services/api";
import { calculateBalances, optimizeSettlement, formatMoney } from "../utils/calculations";
import "../styles/balances.css";
import "../styles/settlement.css";

function FinancesContent({ group, showSettlement = false }) {
    const [balances, setBalances] = useState({});
    const [payments, setPayments] = useState([]);
    const [expenseCount, setExpenseCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [dataError, setDataError] = useState("");
    const [refresh, setRefresh] = useState(0);
    const [from, setFrom] = useState(group.members[0] || "");
    const [to, setTo] = useState(group.members[1] || "");
    const [amount, setAmount] = useState("");

    useEffect(() => {
        let active = true;
        async function fetchData() {
            try {
                const exp = await api.get("/expenses", { params: { groupId: group._id } });
                const pay = await api.get("/settlements", { params: { groupId: group._id } });
                const result = calculateBalances(group.members, exp.data.data, pay.data.data);
                if (active) {
                    setBalances(result);
                    setPayments(pay.data.data);
                    setExpenseCount(exp.data.data.length);
                    setDataError("");
                }
            } catch (err) {
                if (active) setDataError(err.response?.data?.message || err.message || "Failed to load financial data.");
            } finally { if (active) setLoading(false); }
        }
        fetchData();
        return () => { active = false; };
    }, [group, refresh]);

    function reloadData() {
        setLoading(true);
        setError("");
        setRefresh(value => value + 1);
    }

    const selectedFrom = group.members.includes(from) ? from : (group.members[0] || "");
    const selectedTo = group.members.includes(to) ? to : (group.members[1] || group.members[0] || "");

    const transfers = optimizeSettlement(balances);
    let maxAbs = 1;
    let outstanding = 0;
    for (const name in balances) {
        maxAbs = Math.max(maxAbs, Math.abs(balances[name]));
        if (balances[name] > 0) outstanding += balances[name];
    }

    async function recordPayment(sender, receiver, value) {
        setError("");
        const amountText = String(value).trim();
        const payment = Number(amountText);
        const paise = Math.round(payment * 100);
        if (!/^\d+(\.\d{1,2})?$/.test(amountText) || !Number.isSafeInteger(paise) || paise <= 0) {
            setError("Enter a valid payment amount."); return;
        }
        if (sender === receiver || !group.members.includes(sender) || !group.members.includes(receiver)) {
            setError("Choose two different group members."); return;
        }
        if (balances[sender] >= 0 || balances[receiver] <= 0 || paise > Math.min(-balances[sender], balances[receiver])) {
            setError("Payment cannot exceed the outstanding debt or credit."); return;
        }
        setSaving(true);
        try {
            await api.post("/settlements", { groupId: group._id, from: sender, to: receiver, amount: payment });
            setAmount(""); reloadData();
        } catch (err) { setError(err.response?.data?.message || "Could not record payment."); }
        finally { setSaving(false); }
    }

    function markPaid(transfer) {
        if (window.confirm(`Confirm that ${transfer.from} paid ${transfer.to} ${formatMoney(transfer.amount)}?`)) {
            recordPayment(transfer.from, transfer.to, transfer.amount);
        }
    }

    async function undoPayment(id) {
        if (!window.confirm("Undo this payment?")) return;
        setSaving(true); setError("");
        try {
            await api.delete(`/settlements/${id}`, { params: { groupId: group._id } });
            reloadData();
        } catch (err) { setError(err.response?.data?.message || "Could not undo payment."); }
        finally { setSaving(false); }
    }

    if (loading) return <main className="page">Loading financial information...</main>;
    if (dataError) return <main className="page"><p className="error-msg show">{dataError}</p><button className="btn-primary-inline" onClick={reloadData}>Reload data</button></main>;

    if (!showSettlement) return (
        <div className="original-balances"><main className="page balances-page">
            <section className="balances-hero"><span className="balances-kicker">GROUP FINANCIAL OVERVIEW</span><h1>Balances</h1><p>See where everyone stands. Positive balances mean a member should receive money; negative balances mean they owe money to the group.</p></section>
            <div className="balances-key"><span className="balances-key-item"><span className="balances-key-dot positive" />Should receive</span><span className="balances-key-item"><span className="balances-key-dot negative" />Needs to pay</span><span className="balances-key-item"><span className="balances-key-dot zero" />Settled</span></div>
            <section className="card balances-card"><h2 className="balances-card-heading">Member balances</h2><div className="balances">
                {group.members.length === 0 && <div className="empty-state"><b>No members</b>Add members to see balances.</div>}
                {group.members.map(name => {
                    const balance = balances[name] || 0;
                    const status = balance > 0 ? "pos" : balance < 0 ? "neg" : "zero";
                    const width = Math.abs(balance) / maxAbs * 50;
                    return <div className="bal-row" key={name}><span className="name">{name}</span><div className="bal-track">{balance !== 0 && <div className={`bal-bar ${status}`} style={{ width: `${width}%`, left: `${balance < 0 ? 50 - width : 50}%` }} />}</div><span className={`bal-amt ${status}`}>{balance > 0 ? "+" : ""}{formatMoney(balance / 100)}</span></div>;
                })}
            </div><div className="balances-note">Outstanding: {formatMoney(outstanding / 100)}. These balances include recorded expenses and confirmed payments.</div></section>
        </main></div>
    );

    return (
        <div className="original-settlement"><main className="page settlement-page">
            <header className="settlement-hero"><p className="settlement-kicker">Group payments</p><h1>Settlement</h1><p>Clear shared expenses with fewer practical transfers. Confirm payments only after the money has actually moved.</p></header>
            <p className={`error-msg${error ? " show" : ""}`} role="alert">{error}</p>
            <section className="settlement-plan"><h2><span className="section-mark">↗</span>Optimized settlement plan</h2><p className="settle-sub">FairShare matches who owes with who should receive. Outstanding: {formatMoney(outstanding / 100)}.</p><div className="slips">
                {transfers.length === 0 && <div className="settle-clear">{expenseCount === 0 ? "Add expenses to generate a settlement plan." : "✓ All settled — nobody owes anything."}</div>}
                {transfers.map((transfer, index) => <div className="slip" key={`${transfer.from}-${transfer.to}-${index}`}><div className="route">{transfer.from} <span className="arrow">→</span> {transfer.to}</div><div className="pay">{formatMoney(transfer.amount)}</div><small>Transfer {index + 1} of {transfers.length}</small><button className="btn-mark-paid" type="button" disabled={saving} onClick={() => markPaid(transfer)}>Mark as paid</button></div>)}
            </div></section>
            <div className="settlement-lower">
                <section className="card"><h2><span className="section-mark">₹</span>Record a payment</h2><p className="hint-line">Record a partial payment or a transfer made outside FairShare.</p>
                    <form onSubmit={e => { e.preventDefault(); recordPayment(selectedFrom, selectedTo, amount); }}>
                        <div className="row"><div><label htmlFor="settle-from">Who paid</label><select id="settle-from" value={selectedFrom} onChange={e => setFrom(e.target.value)}>{group.members.map(name => <option key={name}>{name}</option>)}</select></div><div><label htmlFor="settle-to">Who received it</label><select id="settle-to" value={selectedTo} onChange={e => setTo(e.target.value)}>{group.members.map(name => <option key={name}>{name}</option>)}</select></div></div>
                        <label htmlFor="settle-amount">Amount (₹)</label><input id="settle-amount" type="number" min="0.01" step="0.01" required placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} /><button className="btn-primary" disabled={saving || group.members.length < 2}>Record payment</button>
                    </form>
                </section>
                <section className="card"><h2><span className="section-mark">↻</span>Payment history</h2><div className="ledger">{payments.length === 0 ? <div className="empty-state"><b>No payments recorded yet</b>Confirmed settlements will show up here.</div> : payments.map(payment => <div className="payment-row" key={payment._id}><div className="route">{payment.from} <span className="arrow">→</span> {payment.to}</div><div className="p-meta">{new Date(payment.settledAt).toLocaleDateString("en-IN")}</div><div className="p-amt">{formatMoney(payment.amount)}</div><button type="button" className="btn-danger-sm" disabled={saving} onClick={() => undoPayment(payment._id)}>Undo</button></div>)}</div></section>
            </div>
        </main></div>
    );
}

function Finances({ showSettlement = false }) {
    const { group } = useOutletContext();
    return <FinancesContent key={group._id} group={group} showSettlement={showSettlement} />;
}

export default Finances;
