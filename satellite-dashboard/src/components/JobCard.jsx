import { motion } from "framer-motion";

const GROUP_COLORS = {
  forest: "#22c55e",
  water:  "#3b82f6",
  urban:  "#f97316",
  other:  "#a855f7",
};

function formatDate(iso) {
  const d = new Date(iso);
  return (
    d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) +
    ", " +
    d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
  );
}

function badgeClass(cls) {
  const c = cls.toLowerCase();
  if (c === "forest") return "badge-forest";
  if (c === "water")  return "badge-water";
  if (c === "urban")  return "badge-urban";
  return "badge-other";
}

export default function JobCard({ job, onClick, onDelete }) {
  const groups = job.land_use_classification.groups;

  const miniGroups = [
    { label: "Forest", pct: groups.forest.percent, color: GROUP_COLORS.forest },
    { label: "Water",  pct: groups.water.percent,  color: GROUP_COLORS.water  },
    { label: "Urban",  pct: groups.urban.percent,  color: GROUP_COLORS.urban  },
    { label: "Other",  pct: groups.other.percent,  color: GROUP_COLORS.other  },
  ];

  return (
    <motion.div
      className="card history-card"
      onClick={onClick}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
    >
      <img
        className="history-thumb"
        src={job.source_image}
        alt="Satellite thumbnail"
        onError={(e) => { e.target.style.background = "#1e293b"; e.target.src = ""; }}
        loading="lazy"
      />
      <div className="history-body">
        <div className="history-date">{formatDate(job.analyzed_at)}</div>
        <div className="history-badges">
          <span className={`badge ${badgeClass(job.dominant_class)}`}>{job.dominant_class}</span>
          <span style={{ color: "#94a3b8", fontSize: "0.78rem" }}>{job.dominant_detailed}</span>
        </div>
        <div className="history-mini-bars">
          {miniGroups.map(({ label, pct, color }) => (
            <div className="mini-bar-row" key={label}>
              <span className="mini-bar-label">{label}</span>
              <div className="mini-bar-track">
                <div className="mini-bar-fill" style={{ width: `${pct}%`, background: color }} />
              </div>
              <span className="mini-bar-pct">{pct.toFixed(1)}%</span>
            </div>
          ))}
        </div>
        {onDelete && (
          <button
            className="btn-delete"
            onClick={(e) => { e.stopPropagation(); onDelete(job.job_id); }}
          >
            🗑 Delete
          </button>
        )}
      </div>
    </motion.div>
  );
}
