import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ArrowRight, CheckCircle, RotateCcw } from "lucide-react";

import api from "../services/api";

import {
    calculateBalances,
    optimizeSettlement,
    formatMoney
} from "../utils/calculations";


function Finances({ showSettlement = false }) {

    const { group } = useOutletContext();

    const [balances, setBalances] = useState({});
    const [transactions, setTransactions] = useState([]);
    const [settlements, setSettlements] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [refresh, setRefresh] = useState(0);


    // Fetch expenses and settlement history
    useEffect(() => {

        const fetchData = async () => {

            try {

                const expenseResponse = await api.get(
                    "/expenses",
                    {
                        params: { groupId: group._id }
                    }
                );

                const settlementResponse = await api.get(
                    "/settlements",
                    {
                        params: { groupId: group._id }
                    }
                );

                const expenses = expenseResponse.data.data;
                const payments = settlementResponse.data.data;

                const result = calculateBalances(
                    group.members,
                    expenses,
                    payments
                );

                setBalances(result);

                setTransactions(
                    optimizeSettlement(result)
                );

                setSettlements(payments);

            } catch (err) {

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Failed to load financial data."
                );

                setTransactions([]);

            } finally {

                setLoading(false);
            }
        };

        fetchData();

    }, [group, refresh]);


    // Reload data after recording or undoing a payment
    const reloadData = () => {

        setError("");
        setLoading(true);
        setRefresh(value => value + 1);
    };


    // Record a completed payment
    const recordPayment = async (transaction) => {

        const input = window.prompt(
            `Enter amount paid by ${transaction.from} to ${transaction.to}`,
            transaction.amount.toFixed(2)
        );

        if (input === null) {
            return;
        }

        const amount = Number(input);

        if (
            !/^\d+(\.\d{1,2})?$/.test(input.trim()) ||
            amount <= 0 ||
            amount > transaction.amount
        ) {

            setError("Please enter a valid payment amount.");
            return;
        }

        setSaving(true);
        setError("");

        try {

            await api.post("/settlements", {

                groupId: group._id,
                from: transaction.from,
                to: transaction.to,
                amount: amount

            });

            reloadData();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Could not record payment."
            );

        } finally {

            setSaving(false);
        }
    };


    // Undo a recorded settlement
    const undoPayment = async (settlementId) => {

        const answer = window.confirm(
            "Undo this payment and restore the previous balance?"
        );

        if (!answer) {
            return;
        }

        setSaving(true);
        setError("");

        try {

            await api.delete(
                `/settlements/${settlementId}`,
                {
                    params: { groupId: group._id }
                }
            );

            reloadData();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Failed to undo payment."
            );

        } finally {

            setSaving(false);
        }
    };


    // Calculate total outstanding money
    let totalOutstanding = 0;

    for (const name in balances) {

        if (balances[name] > 0) {
            totalOutstanding += balances[name];
        }
    }


    if (loading) {
        return <p>Loading financial information...</p>;
    }


    return (
        <div>

            <h2 className="text-2xl font-bold mb-5">
                {showSettlement
                    ? "Settlement Optimizer"
                    : "Group Balances"}
            </h2>


            {error && (

                <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-5">

                    <p>{error}</p>

                    <button
                        onClick={reloadData}
                        disabled={saving}
                        className="underline mt-2"
                    >
                        Reload data
                    </button>

                </div>

            )}


            {/* Financial summary */}

            {!error && (

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">

                    <div className="bg-white border border-slate-200 rounded-xl p-5">

                        <p className="text-slate-500">
                            Total Outstanding
                        </p>

                        <h3 className="text-3xl font-bold mt-2">

                            {formatMoney(totalOutstanding / 100)}

                        </h3>

                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-5">

                        <p className="text-slate-500">
                            Suggested Payments
                        </p>

                        <h3 className="text-3xl font-bold text-emerald-700 mt-2">

                            {transactions.length}

                        </h3>

                    </div>

                </div>

            )}


            {/* Balances page */}

            {!showSettlement && !error && (

                <div className="bg-white border border-slate-200 rounded-xl p-6">

                    <h3 className="text-xl font-semibold mb-5">
                        Member Balances
                    </h3>

                    <div className="space-y-3">

                        {Object.keys(balances).map((name) => (

                            <div
                                key={name}
                                className="flex items-center justify-between bg-slate-50 p-4 rounded-lg"
                            >

                                <div className="flex items-center gap-3">

                                    <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">

                                        {name.charAt(0).toUpperCase()}

                                    </div>

                                    <div>

                                        <p className="font-medium">
                                            {name}
                                        </p>

                                        <p className="text-sm text-slate-500">

                                            {balances[name] > 0
                                                ? "Should receive"
                                                : balances[name] < 0
                                                    ? "Needs to pay"
                                                    : "Settled"}

                                        </p>

                                    </div>

                                </div>

                                <p className={
                                    balances[name] > 0
                                        ? "text-emerald-700 font-bold"
                                        : balances[name] < 0
                                            ? "text-red-600 font-bold"
                                            : "text-slate-500 font-bold"
                                }>

                                    {balances[name] > 0 && "+"}

                                    {formatMoney(balances[name] / 100)}

                                </p>

                            </div>

                        ))}

                    </div>

                </div>

            )}


            {/* Settlement page */}

            {showSettlement && !error && (

                <>

                    <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6">

                        <h3 className="text-xl font-semibold mb-2">
                            Suggested Settlement Plan
                        </h3>

                        <p className="text-slate-500 mb-5">
                            Suggested payments using the greedy algorithm.
                        </p>


                        {transactions.length === 0 && (

                            <div className="bg-emerald-50 text-emerald-700 rounded-xl p-8 text-center">

                                <CheckCircle
                                    size={40}
                                    className="mx-auto mb-3"
                                />

                                <h3 className="font-bold text-lg">
                                    All settled up!
                                </h3>

                                <p>No outstanding payments.</p>

                            </div>

                        )}


                        <div className="space-y-3">

                            {transactions.map((transaction, index) => (

                                <div
                                    key={index}
                                    className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 rounded-lg p-4"
                                >

                                    <div className="flex items-center gap-3">

                                        <span className="font-medium text-red-600">
                                            {transaction.from}
                                        </span>

                                        <ArrowRight
                                            size={20}
                                            className="text-slate-400"
                                        />

                                        <span className="font-medium text-emerald-700">
                                            {transaction.to}
                                        </span>

                                    </div>

                                    <p className="font-bold">

                                        {formatMoney(transaction.amount)}

                                    </p>

                                    <button
                                        disabled={saving}
                                        onClick={() => recordPayment(transaction)}
                                        className="bg-emerald-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                                    >
                                        Mark as Paid
                                    </button>

                                </div>

                            ))}

                        </div>

                    </div>


                    {/* Payment history */}

                    <div className="bg-white border border-slate-200 rounded-xl p-6">

                        <h3 className="text-xl font-semibold mb-5">
                            Payment History
                        </h3>

                        {settlements.length === 0 && (

                            <p className="text-slate-500">
                                No payments recorded yet.
                            </p>

                        )}

                        <div className="space-y-3">

                            {settlements.map((settlement) => (

                                <div
                                    key={settlement._id}
                                    className="flex flex-wrap justify-between items-center gap-3 bg-slate-50 rounded-lg p-4"
                                >

                                    <div>

                                        <p className="font-medium">

                                            {settlement.from} paid {settlement.to}

                                        </p>

                                        <p className="text-sm text-slate-500">

                                            {new Date(
                                                settlement.settledAt
                                            ).toLocaleDateString("en-IN")}

                                        </p>

                                    </div>

                                    <p className="font-semibold text-emerald-700">

                                        {formatMoney(settlement.amount)}

                                    </p>

                                    <button
                                        disabled={saving}
                                        onClick={() => undoPayment(settlement._id)}
                                        className="flex items-center gap-2 bg-red-50 text-red-600 px-3 py-2 rounded-lg disabled:opacity-50"
                                    >

                                        <RotateCcw size={16} />

                                        Undo

                                    </button>

                                </div>

                            ))}

                        </div>

                    </div>

                </>

            )}

        </div>
    );
}

export default Finances;