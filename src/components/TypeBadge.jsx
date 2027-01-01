import { TYPE_COLORS } from "../lib/types.js";

function TypeBadge({ type, suffix }) {
  return (
    <span className="badge" style={{ "--type": TYPE_COLORS[type] }}>
      {type}
      {suffix && <b>{suffix}</b>}
    </span>
  );
}

export default TypeBadge;
