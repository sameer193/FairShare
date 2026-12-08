
import { useEffect, useState } from "react";
import {
    Link,
    useNavigate,
    useOutletContext,
    useParams
} from "react-router-dom";

import api from "../services/api";
import { calculateShares } from "../utils/calculations";


// Reusable form for creating and editing expenses
function ExpenseForm({ group, oldExpense }) {

    const navigate = useNavigate();

    const [description, setDescription] = useState(
        oldExpense ? oldExpense.description : ""
    );

    const [amount, setAmount] = useState(
        oldExpense ? String(oldExpense.amount) : ""
    );

    const [paidBy, setPaidBy] = useState(
        oldExpense ? oldExpense.paidBy : group.members[0] || ""
    );

    const [splitType, setSplitType] = useState(
        oldExpense && oldExpense.splitType !== "equal"
            ? "exact"
            : "equal"
    );

    const [members, setMembers] = useState(() => {

        const list = [];

        for (const name of group.members) {

            let participant = null;

            if (oldExpense) {
                participant = oldExpense.participants.find(
                    item => item.memberId === name
                );
            }

            list.push({
                name: name,
                selected: oldExpense ? Boolean(participant) : true,
                value: participant ? String(participant.shareAmount) : ""
            });
        }

        return list;
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);


    // Select or unselect a participant
    const toggleMember = (index) => {

        const updated = [...members];

        updated[index] = {
            ...updated[index],
            selected: !updated[index].selected
        };

        setMembers(updated);
    };


    // Update the exact amount or percentage
    const updateShare = (index, value) => {

        const updated = [...members];

        updated[index] = {
            ...updated[index],
            value: value
        };

        setMembers(updated);
    };


    // Save expense to MongoDB through the API
    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");
        setLoading(true);

        try {

            if (!description.trim()) {
                throw new Error("Enter an expense description.");
            }

            if (!group.members.includes(paidBy)) {
                throw new Error("Please select a valid payer.");
            }

            const selectedMembers = members.filter(
                member => member.selected
            );

            const participants = calculateShares(
                amount,
                splitType,
                selectedMembers
            );

            const expenseData = {
                groupId: group._id,
                description: description.trim(),
                amount: Number(amount),
                paidBy: paidBy,
                splitType: splitType,
                participants: participants
            };

            if (oldExpense) {

                await api.put(
                    `/expenses/${oldExpense._id}`,
                    expenseData
                );

            } else {

                await api.post("/expenses", expenseData);

            }

            navigate(`/groups/${group._id}/ledger`);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                err.message ||
                "Could not save expense."
            );

        } finally {

            setLoading(false);
        }
    };


    const inputStyle =
        "w-full border border-slate-300 rounded-lg p-3";


    if (group.members.length < 2) {

        return (
            <div className="bg-white border rounded-xl p-6">

                <p className="mb-4">
                    Add at least two members before adding expenses.
                </p>

                <Link
                    to={`/groups/${group._id}/members`}
                    className="text-emerald-700 font-semibold"
                >
                    Manage Members
                </Link>

            </div>
        );
    }


    return (
        <div>

            <h2 className="text-2xl font-bold mb-5">
                {oldExpense ? "Edit Expense" : "Add Expense"}
            </h2>

            {error && (
                <p className="bg-red-50 text-red-700 rounded-lg p-3 mb-4">
                    {error}
                </p>
            )}

            {oldExpense?.splitType === "percentage" && (
                <p className="bg-amber-50 text-amber-800 rounded-lg p-3 mb-4">
                    Original percentages were not stored.
                    Existing shares are loaded as exact amounts.
                </p>
            )}

            <form
                onSubmit={handleSubmit}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
            >

                <div>

                    <label className="block font-medium mb-2">
                        Description
                    </label>

                    <input
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Example: Restaurant dinner"
                        required
                        maxLength={200}
                        className={inputStyle}
                    />

                </div>


                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                    <div>

                        <label className="block font-medium mb-2">
                            Amount (₹)
                        </label>

                        <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0.00"
                            required
                            className={inputStyle}
                        />

                    </div>

                    <div>

                        <label className="block font-medium mb-2">
                            Paid By
                        </label>

                        <select
                            value={paidBy}
                            onChange={(e) => setPaidBy(e.target.value)}
                            className={inputStyle}
                        >

                            {group.members.map((name) => (

                                <option key={name} value={name}>
                                    {name}
                                </option>

                            ))}

                        </select>

                    </div>

                </div>


                <div>

                    <label className="block font-medium mb-3">
                        Split Method
                    </label>

                    <div className="grid grid-cols-3 gap-2">

                        {["equal", "exact", "percentage"].map((type) => (

                            <button
                                key={type}
                                type="button"
                                onClick={() => setSplitType(type)}
                                className={
                                    splitType === type
                                        ? "bg-emerald-700 text-white rounded-lg p-3 capitalize"
                                        : "bg-slate-100 rounded-lg p-3 capitalize"
                                }
                            >
                                {type}
                            </button>

                        ))}

                    </div>

                </div>


                <div>

                    <h3 className="text-lg font-semibold mb-3">
                        Split Between
                    </h3>

                    {splitType === "equal" && (
                        <p className="text-slate-500 mb-4">
                            The amount will be divided equally among selected members.
                        </p>
                    )}

                    {splitType === "exact" && (
                        <p className="text-slate-500 mb-4">
                            Enter the amount each member owes.
                        </p>
                    )}

                    {splitType === "percentage" && (
                        <p className="text-slate-500 mb-4">
                            Enter percentages that add up to 100%.
                        </p>
                    )}

                    <div className="space-y-3">

                        {members.map((member, index) => (

                            <div
                                key={member.name}
                                className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 rounded-lg p-4"
                            >

                                <label className="flex items-center gap-3">

                                    <input
                                        type="checkbox"
                                        checked={member.selected}
                                        onChange={() => toggleMember(index)}
                                        className="w-5 h-5 accent-emerald-700"
                                    />

                                    {member.name}

                                </label>

                                {member.selected && splitType !== "equal" && (

                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={member.value}
                                        onChange={(e) =>
                                            updateShare(index, e.target.value)
                                        }
                                        placeholder={
                                            splitType === "exact"
                                                ? "Amount (₹)"
                                                : "Percentage (%)"
                                        }
                                        required
                                        className="w-36 border border-slate-300 bg-white rounded-lg p-2"
                                    />

                                )}

                            </div>

                        ))}

                    </div>

                </div>


                <div className="flex flex-wrap gap-3">

                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-emerald-700 text-white rounded-lg px-6 py-3 disabled:opacity-50"
                    >
                        {loading
                            ? "Saving..."
                            : oldExpense
                                ? "Update Expense"
                                : "Save Expense"
                        }
                    </button>

                    <Link
                        to={`/groups/${group._id}/ledger`}
                        className="bg-slate-100 rounded-lg px-6 py-3"
                    >
                        Cancel
                    </Link>

                </div>

            </form>

        </div>
    );
}


// Load an existing expense when editing
function Expense() {

    const { group } = useOutletContext();
    const { expenseId } = useParams();

    const [result, setResult] = useState(null);

    useEffect(() => {

        if (!expenseId) {
            return;
        }

        const fetchExpense = async () => {

            try {

                const response = await api.get(
                    `/expenses/${expenseId}`
                );

                const expense = response.data.data;

                if (expense.groupId !== group._id) {
                    throw new Error("Expense does not belong to this group.");
                }

                setResult({
                    id: expenseId,
                    expense: expense,
                    error: ""
                });

            } catch (err) {

                setResult({
                    id: expenseId,
                    expense: null,
                    error: err.response?.data?.message || err.message
                });
            }
        };

        fetchExpense();

    }, [expenseId, group._id]);


    if (expenseId) {

        if (!result || result.id !== expenseId) {
            return <p>Loading expense...</p>;
        }

        if (result.error) {
            return <p className="text-red-600">{result.error}</p>;
        }
    }


    return (
        <ExpenseForm
            key={`${group._id}-${expenseId || "new"}`}
            group={group}
            oldExpense={expenseId ? result.expense : null}
        />
    );
}

export default Expense;
