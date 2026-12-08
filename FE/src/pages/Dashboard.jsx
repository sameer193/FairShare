import { useEffect, useState } from "react";
import { Users, FolderOpen, Plus } from "lucide-react";

import { useAuth } from "../context/useAuth";
import GroupCard from "../components/GroupCard";
import api from "../services/api";

function Dashboard() {

    const { user } = useAuth();

    const [groups, setGroups] = useState([]);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);

    // Load all groups
    const fetchGroups = async () => {

        try {

            const response = await api.get("/groups");

            setGroups(response.data.data);

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Failed to load groups."
            );

        } finally {

            setLoading(false);
        }
    };

    useEffect(() => {

        let active = true;

        api.get("/groups")

            .then((response) => {

                if (active) {
                    setGroups(response.data.data);
                }

            })

            .catch((err) => {

                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Failed to load groups."
                    );
                }

            })

            .finally(() => {

                if (active) {
                    setLoading(false);
                }

            });

        return () => {
            active = false;
        };

    }, []);

    // Create a new group
    const createGroup = async (e) => {

        e.preventDefault();
        setError("");

        if (!name.trim()) {
            setError("Please enter a group name.");
            return;
        }

        setSaving(true);

        try {

            await api.post("/groups", {
                name: name.trim(),
                description: description.trim()
            });

            setName("");
            setDescription("");
            setShowForm(false);

            await fetchGroups();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Failed to create group."
            );

        } finally {

            setSaving(false);
        }
    };

    // Delete an empty group
    const deleteGroup = async (groupId) => {

        const answer = window.confirm(
            "Are you sure you want to delete this group?"
        );

        if (!answer) {
            return;
        }

        setError("");
        setSaving(true);

        try {

            // Protect existing financial records
            const expenses = await api.get("/expenses", {
                params: { groupId: groupId }
            });

            const settlements = await api.get("/settlements", {
                params: { groupId: groupId }
            });

            if (
                expenses.data.data.length > 0 ||
                settlements.data.data.length > 0
            ) {
                setError("Cannot delete a group containing financial records.");
                return;
            }

            await api.delete(`/groups/${groupId}`);

            await fetchGroups();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Failed to delete group."
            );

        } finally {

            setSaving(false);
        }
    };

    // Count total group memberships
    let totalMembers = 0;

    for (const group of groups) {
        totalMembers += group.members.length;
    }

    return (
        <div>

            <h2 className="text-3xl font-bold mb-2">
                Welcome, {user?.name}!
            </h2>

            <p className="text-slate-500 mb-7">
                Manage your groups and shared expenses.
            </p>

            {/* Statistics */}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">

                <div className="bg-white border border-slate-200 rounded-xl p-5">

                    <FolderOpen className="text-emerald-700 mb-3" />

                    <p className="text-slate-500">
                        Total Groups
                    </p>

                    <h3 className="text-3xl font-bold">
                        {groups.length}
                    </h3>

                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5">

                    <Users className="text-emerald-700 mb-3" />

                    <p className="text-slate-500">
                        Total Group Memberships
                    </p>

                    <h3 className="text-3xl font-bold">
                        {totalMembers}
                    </h3>

                </div>

            </div>

            {/* Group section */}

            <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                <h3 className="text-2xl font-semibold">
                    Your Groups
                </h3>

                <button
                    onClick={() => setShowForm(!showForm)}
                    disabled={saving}
                    className="flex items-center gap-2 bg-emerald-700 text-white px-5 py-3 rounded-lg disabled:opacity-50"
                >
                    <Plus size={20} />
                    {showForm ? "Cancel" : "Create Group"}
                </button>

            </div>

            {error && (
                <p className="bg-red-50 text-red-700 p-3 rounded-lg mb-4">
                    {error}
                </p>
            )}

            {/* Create group form */}

            {showForm && (

                <form
                    onSubmit={createGroup}
                    className="bg-white border border-slate-200 rounded-xl p-5 mb-6 space-y-4"
                >

                    <h3 className="text-xl font-bold">
                        Create New Group
                    </h3>

                    <div>
                        <label className="block mb-2">
                            Group Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Example: Goa Trip"
                            maxLength={100}
                            required
                            className="w-full border border-slate-300 p-3 rounded-lg"
                        />
                    </div>

                    <div>
                        <label className="block mb-2">
                            Description
                        </label>

                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="What is this group for?"
                            rows={3}
                            className="w-full border border-slate-300 p-3 rounded-lg"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="bg-emerald-700 text-white px-5 py-3 rounded-lg disabled:opacity-50"
                    >
                        {saving ? "Creating..." : "Create Group"}
                    </button>

                </form>

            )}

            {loading && <p>Loading groups...</p>}

            {!loading && !error && groups.length === 0 && (

                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">

                    <Users size={40}
                        className="mx-auto text-slate-400 mb-4" />

                    <h3 className="font-semibold text-lg">
                        No groups yet
                    </h3>

                    <p className="text-slate-500 mt-2">
                        Create your first group to get started.
                    </p>

                </div>

            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

                {groups.map((group) => (

                    <GroupCard
                        key={group._id}
                        group={group}
                        onDelete={deleteGroup}
                        disabled={saving}
                    />

                ))}

            </div>

        </div>
    );
}

export default Dashboard;