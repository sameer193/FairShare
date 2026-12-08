import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { UserPlus, Trash2 } from "lucide-react";
import api from "../services/api";

function Members() {

    const { group, setGroup } = useOutletContext();

    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    // Reload group after adding or removing a member
    const fetchGroup = async () => {

        const response = await api.get(
            `/groups/${group._id}`
        );

        setGroup(response.data.data);
    };

    // Add a member
    const addMember = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        const memberName = name.trim();

        if (!memberName) {
            setError("Please enter a member name.");
            return;
        }

        if (memberName.length > 24) {
            setError("Name cannot exceed 24 characters.");
            return;
        }

        // Check duplicate names
        for (const member of group.members) {

            if (
                member.toLowerCase() === memberName.toLowerCase()
            ) {
                setError("This member already exists.");
                return;
            }
        }

        setLoading(true);

        try {

            await api.post("/members", {
                groupId: group._id,
                name: memberName
            });

            setName("");

            await fetchGroup();

            setSuccess("Member added successfully.");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Failed to add member."
            );

        } finally {

            setLoading(false);
        }
    };

    // Remove a member
    const removeMember = async (memberName) => {

        const answer = window.confirm(
            `Remove ${memberName} from this group?`
        );

        if (!answer) {
            return;
        }

        setError("");
        setSuccess("");
        setLoading(true);

        try {

            const expenseResponse = await api.get("/expenses", {
                params: { groupId: group._id }
            });

            const expenses = expenseResponse.data.data;

            // Do not remove members with expense records
            for (const expense of expenses) {

                if (expense.paidBy === memberName) {
                    setError("This member has existing expenses.");
                    return;
                }

                for (const participant of expense.participants) {

                    if (participant.memberId === memberName) {
                        setError("This member is part of an expense.");
                        return;
                    }
                }
            }

            const settlementResponse = await api.get("/settlements", {
                params: { groupId: group._id }
            });

            const settlements = settlementResponse.data.data;

            for (const settlement of settlements) {

                if (
                    settlement.from === memberName ||
                    settlement.to === memberName
                ) {
                    setError("This member has settlement records.");
                    return;
                }
            }

            await api.delete(
                `/members/${encodeURIComponent(memberName)}`,
                {
                    data: {
                        groupId: group._id,
                        name: memberName
                    }
                }
            );

            await fetchGroup();

            setSuccess("Member removed successfully.");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Failed to remove member."
            );

        } finally {

            setLoading(false);
        }
    };

    return (
        <div>

            <h2 className="text-2xl font-bold mb-5">
                Manage Members
            </h2>

            {error && (
                <p className="bg-red-50 text-red-700 rounded-lg p-3 mb-4">
                    {error}
                </p>
            )}

            {success && (
                <p className="bg-emerald-50 text-emerald-700 rounded-lg p-3 mb-4">
                    {success}
                </p>
            )}

            {/* Add member form */}

            <form
                onSubmit={addMember}
                className="bg-white border border-slate-200 rounded-xl p-6 mb-6"
            >

                <h3 className="text-xl font-semibold mb-4">
                    Add New Member
                </h3>

                <div className="flex flex-col sm:flex-row gap-3">

                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter member name"
                        maxLength={24}
                        required
                        className="flex-1 border border-slate-300 rounded-lg p-3"
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center justify-center gap-2 bg-emerald-700 text-white px-5 py-3 rounded-lg disabled:opacity-50"
                    >
                        <UserPlus size={20} />
                        Add Member
                    </button>

                </div>

            </form>

            {/* Members list */}

            <div className="bg-white border border-slate-200 rounded-xl p-6">

                <h3 className="text-xl font-semibold mb-4">
                    Members ({group.members.length})
                </h3>

                {group.members.length === 0 && (
                    <p>No members found.</p>
                )}

                <div className="space-y-3">

                    {group.members.map((member) => (

                        <div
                            key={member}
                            className="flex items-center justify-between bg-slate-50 p-4 rounded-lg"
                        >

                            <div className="flex items-center gap-3">

                                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">

                                    {member.charAt(0).toUpperCase()}

                                </div>

                                <p className="font-medium">
                                    {member}
                                </p>

                            </div>

                            <button
                                onClick={() => removeMember(member)}
                                disabled={loading}
                                aria-label={`Remove ${member}`}
                                className="text-red-500 hover:text-red-700 disabled:opacity-50"
                            >
                                <Trash2 size={20} />
                            </button>

                        </div>

                    ))}

                </div>

            </div>

        </div>
    );
}

export default Members;