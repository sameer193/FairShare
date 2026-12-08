import { Link } from "react-router-dom";
import { User, Mail, LogOut } from "lucide-react";
import { useAuth } from "../context/useAuth";

function Profile() {

    const { user, logout } = useAuth();

    return (
        <div className="max-w-3xl mx-auto">

            <h2 className="text-3xl font-bold mb-2">
                My Profile
            </h2>

            <p className="text-slate-500 mb-6">
                View your FairShare account information.
            </p>

            <div className="bg-white border border-slate-200 rounded-2xl p-7">

                <div className="flex items-center gap-5 mb-8">

                    <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-3xl font-bold">

                        {user.name.charAt(0).toUpperCase()}

                    </div>

                    <div>

                        <h3 className="text-2xl font-bold">
                            {user.name}
                        </h3>

                        <p className="text-slate-500">
                            FairShare Member
                        </p>

                    </div>

                </div>

                <div className="space-y-4">

                    <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-4">

                        <User className="text-emerald-700" />

                        <div>

                            <p className="text-sm text-slate-500">
                                Full Name
                            </p>

                            <p className="font-semibold">
                                {user.name}
                            </p>

                        </div>

                    </div>

                    <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-4">

                        <Mail className="text-emerald-700" />

                        <div>

                            <p className="text-sm text-slate-500">
                                Email Address
                            </p>

                            <p className="font-semibold break-all">
                                {user.email}
                            </p>

                        </div>

                    </div>

                </div>

                <div className="flex flex-wrap gap-4 mt-8">

                    <Link
                        to="/dashboard"
                        className="bg-emerald-700 text-white px-5 py-3 rounded-lg"
                    >
                        Back to Dashboard
                    </Link>

                    <button
                        onClick={logout}
                        className="flex items-center gap-2 bg-red-50 text-red-600 px-5 py-3 rounded-lg"
                    >

                        <LogOut size={18} />
                        Logout

                    </button>

                </div>

            </div>

        </div>
    );
}

export default Profile;