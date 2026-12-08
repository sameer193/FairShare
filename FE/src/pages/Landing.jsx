
import { Link } from "react-router-dom";
import {
    Wallet,
    Users,
    Receipt,
    ArrowRight,
    Scale,
    CheckCircle
} from "lucide-react";

import { useAuth } from "../context/useAuth";


// Reusable feature component
function FeatureCard({ icon, title, description }) {

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

            <div className="bg-emerald-50 text-emerald-700 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
                {icon}
            </div>

            <h3 className="text-xl font-bold mb-2">
                {title}
            </h3>

            <p className="text-slate-500 leading-relaxed">
                {description}
            </p>

        </div>
    );
}


function Landing() {

    const { isAuthenticated } = useAuth();

    return (
        <div className="min-h-screen bg-slate-50">

            {/* Navbar */}

            <header className="bg-white border-b border-slate-200">

                <nav className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4">

                    <Link to="/" className="flex items-center gap-3">

                        <Wallet size={30}
                            className="text-emerald-700" />

                        <h1 className="text-2xl font-bold">
                            FairShare
                        </h1>

                    </Link>

                    <div className="flex items-center gap-4">

                        {isAuthenticated ? (

                            <Link
                                to="/dashboard"
                                className="bg-emerald-700 text-white px-5 py-3 rounded-lg"
                            >
                                Dashboard
                            </Link>

                        ) : (

                            <>

                                <Link to="/login"
                                    className="font-medium">
                                    Login
                                </Link>

                                <Link
                                    to="/register"
                                    className="bg-emerald-700 text-white px-5 py-3 rounded-lg"
                                >
                                    Get Started
                                </Link>

                            </>

                        )}

                    </div>

                </nav>

            </header>


            {/* Hero section */}

            <section className="max-w-7xl mx-auto px-6 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">

                <div>

                    <p className="text-emerald-700 font-semibold mb-4">
                        SMART EXPENSE SHARING
                    </p>

                    <h2 className="text-5xl md:text-6xl font-bold leading-tight mb-6">

                        Share expenses,

                        <span className="block text-emerald-700">
                            not confusion.
                        </span>

                    </h2>

                    <p className="text-lg text-slate-500 leading-relaxed mb-8">

                        Split bills with friends, track shared expenses
                        and settle debts with fewer transactions.

                        FairShare makes group expenses simple.

                    </p>

                    <Link
                        to={isAuthenticated ? "/dashboard" : "/register"}
                        className="inline-flex items-center gap-3 bg-emerald-700 hover:bg-emerald-800 text-white px-6 py-4 rounded-xl font-semibold"
                    >

                        {isAuthenticated ? "Open Dashboard" : "Get Started for Free"}

                        <ArrowRight size={20} />

                    </Link>

                </div>


                {/* Example settlement card */}

                <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-7">

                    <div className="flex items-center gap-3 mb-6">

                        <div className="bg-emerald-100 text-emerald-700 rounded-xl p-3">
                            <Users size={28} />
                        </div>

                        <div>

                            <h3 className="text-xl font-bold">
                                Friends Trip
                            </h3>

                            <p className="text-sm text-slate-500">
                                Example group
                            </p>

                        </div>

                    </div>

                    <div className="bg-emerald-50 rounded-xl p-5 mb-5">

                        <p className="text-emerald-700">
                            Total Group Expenses
                        </p>

                        <h3 className="text-4xl font-bold text-emerald-800 mt-2">
                            ₹5,500
                        </h3>

                    </div>

                    <h4 className="font-semibold mb-4">
                        Suggested Settlements
                    </h4>

                    <div className="flex items-center justify-between gap-2 bg-slate-50 rounded-lg p-4 mb-3">

                        <span>Harman</span>

                        <ArrowRight size={18} />

                        <span>Karan</span>

                        <strong>₹600</strong>

                    </div>

                    <div className="flex items-center justify-between gap-2 bg-slate-50 rounded-lg p-4 mb-5">

                        <span>Sameer</span>

                        <ArrowRight size={18} />

                        <span>Karan</span>

                        <strong>₹400</strong>

                    </div>

                    <p className="flex items-center gap-2 text-emerald-700 text-sm">

                        <CheckCircle size={18} />

                        Only two payments needed in this example.

                    </p>

                </div>

            </section>


            {/* Features section */}

            <section className="max-w-7xl mx-auto px-6 py-14">

                <h2 className="text-3xl font-bold text-center mb-3">
                    Everything you need to split expenses
                </h2>

                <p className="text-slate-500 text-center mb-10">
                    Simple tools for managing shared spending.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    <FeatureCard
                        icon={<Users />}
                        title="Create Groups"
                        description="Organize expenses for trips, roommates, friends and shared activities."
                    />

                    <FeatureCard
                        icon={<Receipt />}
                        title="Flexible Splitting"
                        description="Divide expenses equally, by exact amounts or by percentages."
                    />

                    <FeatureCard
                        icon={<Scale />}
                        title="Smart Settlements"
                        description="Calculate outstanding balances and reduce unnecessary payments using our greedy algorithm."
                    />

                </div>

            </section>


            {/* How it works */}

            <section className="bg-emerald-800 text-white py-16 px-6">

                <div className="max-w-6xl mx-auto">

                    <h2 className="text-3xl font-bold text-center mb-10">
                        How FairShare Works
                    </h2>

                    <div className="grid md:grid-cols-3 gap-8 text-center">

                        <div>

                            <h3 className="text-4xl font-bold mb-3">
                                01
                            </h3>

                            <h4 className="text-xl font-semibold mb-2">
                                Create a Group
                            </h4>

                            <p className="text-emerald-100">
                                Add the people sharing your expenses.
                            </p>

                        </div>

                        <div>

                            <h3 className="text-4xl font-bold mb-3">
                                02
                            </h3>

                            <h4 className="text-xl font-semibold mb-2">
                                Record Expenses
                            </h4>

                            <p className="text-emerald-100">
                                Enter the amount, payer and splitting method.
                            </p>

                        </div>

                        <div>

                            <h3 className="text-4xl font-bold mb-3">
                                03
                            </h3>

                            <h4 className="text-xl font-semibold mb-2">
                                Settle Up
                            </h4>

                            <p className="text-emerald-100">
                                Follow the suggested payments to clear your debts.
                            </p>

                        </div>

                    </div>

                </div>

            </section>


            {/* Footer */}

            <footer className="bg-white border-t border-slate-200 text-center p-8">

                <p className="font-bold text-emerald-700 text-xl mb-2">
                    FairShare
                </p>

                <p className="text-slate-500 text-sm">
                    Dynamic Split-Bill Settlement Optimizer
                </p>

                <p className="text-slate-400 text-sm mt-3">
                    © {new Date().getFullYear()} FairShare. All rights reserved.
                </p>

            </footer>

        </div>
    );
}

export default Landing;
