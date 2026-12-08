
import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { Receipt, Pencil, Trash2, Plus } from "lucide-react";

import api from "../services/api";
import { formatMoney } from "../utils/calculations";


// Reusable expense card
function ExpenseCard({ expense, groupId, onDelete, disabled }) {

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-5">

            <div className="flex flex-wrap items-start justify-between gap-4">

                <div className="flex items-center gap-3">

                    <div className="bg-emerald-50 text-emerald-700 p-3 rounded-lg">
                        <Receipt size={25} />
                    </div>

                    <div>

                        <h3 className="text-lg font-semibold">
                            {expense.description}
                        </h3>

                        <p className="text-sm text-slate-500">
                            Paid by {expense.paidBy}
                        </p>

                    </div>

                </div>

                <div>

                    <h3 className="text-xl font-bold">
                        {formatMoney(expense.amount)}
                    </h3>

                    <p className="text-sm text-slate-500 capitalize">
                        {expense.splitType} split
                    </p>

                </div>

            </div>


            <div className="border-t border-slate-200 mt-4 pt-4">

                <h4 className="font-medium mb-3">
                    Individual Shares
                </h4>

                {expense.participants.map((participant) => (

                    <div
                        key={participant.memberId}
                        className="flex justify-between py-2 text-sm"
                    >

                        <span>
                            {participant.memberId}
                        </span>

                        <span className="font-medium">
                            {formatMoney(participant.shareAmount)}
                        </span>

                    </div>

                ))}

            </div>


            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 mt-4 pt-4">

                <p className="text-sm text-slate-500">
                    {new Date(expense.createdAt).toLocaleDateString("en-IN")}
                </p>

                <div className="flex gap-3">

                    <Link
                        to={`/groups/${groupId}/expense/${expense._id}`}
                        className="flex items-center gap-2 text-emerald-700 bg-emerald-50 px-3 py-2 rounded-lg"
                    >
                        <Pencil size={16} />
                        Edit
                    </Link>

                    <button
                        onClick={() => onDelete(expense._id)}
                        disabled={disabled}
                        className="flex items-center gap-2 text-red-600 bg-red-50 px-3 py-2 rounded-lg disabled:opacity-50"
                    >
                        <Trash2 size={16} />
                        Delete
                    </button>

                </div>

            </div>

        </div>
    );
}


// Main ledger page
function Ledger() {

    const { group } = useOutletContext();

    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");


    // Load all expenses belonging to this group
    useEffect(() => {

        const fetchExpenses = async () => {

            setLoading(true);
            setError("");

            try {

                const response = await api.get("/expenses", {
                    params: {
                        groupId: group._id
                    }
                });

                setExpenses(response.data.data);

            } catch (err) {

                setError(
                    err.response?.data?.message ||
                    "Failed to load expenses."
                );

            } finally {

                setLoading(false);
            }
        };

        fetchExpenses();

    }, [group._id]);


    // Delete an expense
    const deleteExpense = async (expenseId) => {

        const answer = window.confirm(
            "Delete this expense? This will change the group balances."
        );

        if (!answer) {
            return;
        }

        setDeleting(true);
        setError("");

        try {

            await api.delete(`/expenses/${expenseId}`);

            const updatedExpenses = expenses.filter(
                expense => expense._id !== expenseId
            );

            setExpenses(updatedExpenses);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Failed to delete expense."
            );

        } finally {

            setDeleting(false);
        }
    };


    // Calculate total group spending
    let totalExpensePaise = 0;

    for (const expense of expenses) {

        totalExpensePaise += Math.round(expense.amount * 100);
    }

    const totalExpense = totalExpensePaise / 100;


    return (
        <div>

            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">

                <h2 className="text-2xl font-bold">
                    Expense Ledger
                </h2>

                <Link
                    to={`/groups/${group._id}/expense`}
                    className="flex items-center gap-2 bg-emerald-700 text-white px-5 py-3 rounded-lg"
                >
                    <Plus size={20} />
                    Add Expense
                </Link>

            </div>


            {error && (
                <p className="bg-red-50 text-red-700 rounded-lg p-3 mb-4">
                    {error}
                </p>
            )}


            {loading && <p>Loading expenses...</p>}


            {!loading && (

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">

                    <div className="bg-white border border-slate-200 rounded-xl p-5">

                        <p className="text-slate-500">
                            Total Expenses
                        </p>

                        <h3 className="text-3xl font-bold mt-2">
                            {expenses.length}
                        </h3>

                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-5">

                        <p className="text-slate-500">
                            Total Spending
                        </p>

                        <h3 className="text-3xl font-bold text-emerald-700 mt-2">
                            {formatMoney(totalExpense)}
                        </h3>

                    </div>

                </div>

            )}


            {!loading && !error && expenses.length === 0 && (

                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">

                    <Receipt
                        size={40}
                        className="mx-auto text-slate-400 mb-4"
                    />

                    <h3 className="font-semibold">
                        No expenses recorded
                    </h3>

                    <p className="text-slate-500 mt-2">
                        Add your first expense to get started.
                    </p>

                </div>

            )}


            <div className="space-y-4">

                {expenses.map((expense) => (

                    <ExpenseCard
                        key={expense._id}
                        expense={expense}
                        groupId={group._id}
                        onDelete={deleteExpense}
                        disabled={deleting}
                    />

                ))}

            </div>

        </div>
    );
}

export default Ledger;
