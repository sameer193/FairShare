import { Link, Outlet } from "react-router-dom";
import { Wallet, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "../context/useAuth";

function AppLayout() {

    const { user, logout } = useAuth();

    return (
        <div className="min-h-screen bg-slate-50">

            <header className="bg-white border-b border-slate-200">

                <div className="max-w-7xl mx-auto p-5 flex flex-wrap items-center justify-between gap-4">

                    <Link to="/dashboard"
                        className="flex items-center gap-2">

                        <Wallet size={28} className="text-emerald-700" />

                        <h1 className="text-2xl font-bold text-emerald-700">
                            FairShare
                        </h1>

                    </Link>

                    <nav className="flex items-center gap-5">

                        <Link to="/dashboard"
                            className="flex items-center gap-2 text-slate-600">

                            <LayoutDashboard size={18} />
                            Dashboard

                        </Link>

                        <Link
                            to="/profile"
                            className="font-medium text-slate-700 hover:text-emerald-700"
                        >
                            {user?.name}
                        </Link>

                        <button
                            onClick={logout}
                            className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-lg"
                        >
                            <LogOut size={18} />
                            Logout
                        </button>

                    </nav>

                </div>

            </header>

            <main className="max-w-7xl mx-auto p-5 md:p-8">

                <Outlet />

            </main>

        </div>
    );
}

export default AppLayout;