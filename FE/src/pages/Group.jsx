
import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";

import {
    Users,
    UserPlus,
    Wallet,
    Receipt,
    Scale
} from "lucide-react";

import api from "../services/api";

import {
    calculateBalances,
    formatMoney
} from "../utils/calculations";


// Reusable statistics card
function StatCard({ icon, title, value }) {

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-5">

            <div className="text-emerald-700 mb-3">
                {icon}
            </div>

            <p className="text-slate-500">
                {title}
            </p>

            <h3 className="text-2xl font-bold mt-2">
                {value}
            </h3>

        </div>
    );
}


function Group() {

    const { group } = useOutletContext();

    const [expenses, setExpenses] = useState([]);
    const [settlements, setSettlements] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load group financial information
    useEffect(() => {

        const fetchData = async () => {

            setLoading(true);
            setError("");

            try {

                const expenseResponse = await api.get("/expenses", {
                    params: { groupId: group._id }
                });

                const settlementResponse = await api.get("/settlements", {
                    params: { groupId: group._id }
                });

                setExpenses(expenseResponse.data.data);
                setSettlements(settlementResponse.data.data);

            } catch (err) {

                setError(
                    err.response?.data?.message ||
                    "Failed to load group information."
                );

            } finally {

                setLoading(false);
            }
        };

        fetchData();

    }, [group._id]);


    // Calculate total spending
    let totalSpending = 0;

    for (const expense of expenses) {
        totalSpending += Math.round(expense.amount * 100);
    }


    // Calculate outstanding money
    let totalOutstanding = 0;
    let calculationError = "";

    try {

        const balances = calculateBalances(
            group.members,
            expenses,
            settlements
        );

        for (const name in balances) {

            if (balances[name] > 0) {
                totalOutstanding += balances[name];
            }
        }

    } catch (err) {

        calculationError = err.message;
    }


    return (
        <div>

            <h2 className="text-2xl font-bold mb-5">
                Group Overview
            </h2>

            {loading && <p className="mb-5">Loading statistics...</p>}

            {(error || calculationError) && (

                <p className="bg-red-50 text-red-700 p-4 rounded-lg mb-5">

                    {error || calculationError}

                </p>

            )}


            {/* Group statistics */}

            {!loading && !error && !calculationError && (

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7">

                    <StatCard
                        icon={<Users size={26} />}
                        title="Total Members"
                        value={group.members.length}
                    />

                    <StatCard
                        icon={<Receipt size={26} />}
                        title="Total Expenses"
                        value={expenses.length}
                    />

                    <StatCard
                        icon={<Wallet size={26} />}
                        title="Total Spending"
                        value={formatMoney(totalSpending / 100)}
                    />

                    <StatCard
                        icon={<Scale size={26} />}
                        title="Outstanding"
                        value={formatMoney(totalOutstanding / 100)}
                    />

                </div>

            )}


            {/* Quick actions */}

            <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6">

                <h3 className="text-xl font-semibold mb-4">
                    Quick Actions
                </h3>

                <div className="flex flex-wrap gap-3">

                    <Link
                        to="expense"
                        className="bg-emerald-700 text-white px-5 py-3 rounded-lg"
                    >
                        Add Expense
                    </Link>

                    <Link
                        to="ledger"
                        className="bg-slate-100 px-5 py-3 rounded-lg"
                    >
                        View Ledger
                    </Link>

                    <Link
                        to="settlement"
                        className="bg-slate-100 px-5 py-3 rounded-lg"
                    >
                        Settle Up
                    </Link>

                </div>

            </div>


            {/* Members section */}

            <div className="bg-white border border-slate-200 rounded-xl p-6">

                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">

                    <h3 className="text-xl font-semibold">
                        Group Members
                    </h3>

                    <Link
                        to="members"
                        className="flex items-center gap-2 bg-emerald-700 text-white px-4 py-2 rounded-lg"
                    >

                        <UserPlus size={18} />
                        Manage Members

                    </Link>

                </div>

                {group.members.length === 0 && (
                    <p>No members added yet.</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">

                    {group.members.map((member) => (

                        <div
                            key={member}
                            className="flex items-center gap-3 bg-slate-50 rounded-lg p-4"
                        >

                            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">

                                {member.charAt(0).toUpperCase()}

                            </div>

                            <p className="font-medium">
                                {member}
                            </p>

                        </div>

                    ))}

                </div>

            </div>

        </div>
    );
}

export default Group;
