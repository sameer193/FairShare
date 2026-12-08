import { Link } from "react-router-dom";
import { formatMoney } from "../utils/calculations";
function GroupCard({ group, onDelete, disabled }) {
    return (
        <div>
            <Link className="group-card" to={`/groups/${group._id}`}>
                <b>{group.name}</b>
                <span className="g-meta">{group.members.length} members · {group.expenseCount} expenses</span>
                <div className="g-total">{formatMoney(group.spending)}</div>
                {group.description && <span className="g-meta">{group.description}</span>}
            </Link>
            <button className="btn-danger-sm" style={{ marginTop: 8 }} disabled={disabled} onClick={() => onDelete(group._id)}>Delete</button>
        </div>
    );
}
export default GroupCard;
