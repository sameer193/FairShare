import { useEffect, useState } from "react";
import {
    Link,
    NavLink,
    Outlet,
    useParams
} from "react-router-dom";

import { ArrowLeft, Users } from "lucide-react";
import api from "../services/api";

function GroupLayout() {

    const { groupId } = useParams();

    const [group, setGroup] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchGroup = async () => {

            setGroup(null);
            setError("");

            try {

                const response = await api.get(
                    `/groups/${groupId}`
                );

                setGroup(response.data.data);

            } catch (err) {

                setError(
                    err.response?.data?.message ||
                    "Failed to load group."
                );
            }
        };

        fetchGroup();

    }, [groupId]);

    if (error) {
        return <p className="text-red-600">{error}</p>;
    }

    if (!group || group._id !== groupId) {
        return <p>Loading group...</p>;
    }

    const navStyle = ({ isActive }) => {

        if (isActive) {
            return "bg-emerald-700 text-white px-4 py-2 rounded-lg";
        }

        return "text-slate-600 hover:bg-slate-100 px-4 py-2 rounded-lg";
    };

    return (
        <div>

            <Link
                to="/dashboard"
                className="flex items-center gap-2 text-slate-600 mb-5"
            >
                <ArrowLeft size={18} />
                Back to Dashboard
            </Link>

            <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6">

                <div className="flex items-center gap-4">

                    <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl">
                        <Users size={30} />
                    </div>

                    <div>

                        <h1 className="text-3xl font-bold">
                            {group.name}
                        </h1>

                        <p className="text-slate-500 mt-1">
                            {group.description}
                        </p>

                    </div>

                </div>

            </div>

            {/* Group navigation */}

            <nav className="flex flex-wrap gap-2 bg-white border border-slate-200 rounded-xl p-3 mb-6">

                <NavLink
                    to={`/groups/${groupId}`}
                    end
                    className={navStyle}
                >
                    Overview
                </NavLink>

                <NavLink
                    to={`/groups/${groupId}/members`}
                    className={navStyle}
                >
                    Members
                </NavLink>
                <NavLink
                    to={`/groups/${groupId}/expense`}
                    className={navStyle}
                >
                    Add Expense
                </NavLink>

                <NavLink
                    to={`/groups/${groupId}/ledger`}
                    className={navStyle}
                >
                    Ledger
                </NavLink>
                <NavLink
                    to={`/groups/${groupId}/balances`}
                    className={navStyle}
                >
                    Balances
                </NavLink>

                <NavLink
                    to={`/groups/${groupId}/settlement`}
                    className={navStyle}
                >
                    Settlement
                </NavLink>

            </nav>

            <Outlet context={{ group, setGroup }} />

        </div>
    );
}

export default GroupLayout;