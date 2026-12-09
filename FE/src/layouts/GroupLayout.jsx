import { useEffect, useState } from "react";
import { Link, Outlet, useParams } from "react-router-dom";
import api from "../services/api";

function GroupLayout() {
    const { groupId } = useParams();
    const [group, setGroup] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        api.get(`/groups/${groupId}`).then(response => {
            if (active) { setGroup(response.data.data); setError(""); }
        }).catch(err => {
            if (active) setError(err.response?.data?.message || "Failed to load group.");
        });
        return () => { active = false; };
    }, [groupId]);

    if (error) return <main className="page"><p className="error-msg show">{error}</p></main>;
    if (!group || group._id !== groupId) return <main className="page">Loading group...</main>;
    return (
        <>
            <div className="breadcrumb" style={{ background: "var(--green-deep)" }}>Currently editing <b>{group.name}</b><Link to="/dashboard">Switch group</Link></div>
            <Outlet context={{ group, setGroup }} />
        </>
    );
}
export default GroupLayout;
