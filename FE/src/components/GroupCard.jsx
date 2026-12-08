import { Link } from "react-router-dom";
import { Users, ArrowRight, Trash2 } from "lucide-react";

function GroupCard({ group, onDelete, disabled }) {

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition">

            <div className="flex justify-between items-center mb-5">

                <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl">
                    <Users size={25} />
                </div>

                <button
                    onClick={() => onDelete(group._id)}
                    disabled={disabled}
                    aria-label="Delete group"
                    className="text-slate-400 hover:text-red-600 disabled:opacity-50"
                >
                    <Trash2 size={20} />
                </button>

            </div>

            <h3 className="text-xl font-bold mb-2">
                {group.name}
            </h3>

            <p className="text-slate-500 mb-4">
                {group.description || "No description added."}
            </p>

            <p className="text-sm text-slate-600 mb-5">
                {group.members?.length || 0} members
            </p>

            <Link
                to={`/groups/${group._id}`}
                className="flex items-center justify-between bg-emerald-50 text-emerald-700 font-medium p-3 rounded-lg"
            >
                Open Group
                <ArrowRight size={18} />
            </Link>

        </div>
    );
}

export default GroupCard;
