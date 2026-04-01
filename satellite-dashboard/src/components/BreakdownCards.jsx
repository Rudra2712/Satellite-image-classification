const GROUP_COLORS = {
  forest: "#22c55e",
  water:  "#3b82f6",
  urban:  "#f97316",
  other:  "#a855f7",
};
const GROUP_MEMBERS = {
  forest: ["Forest","HerbaceousVegetation","Pasture","AnnualCrop","PermanentCrop"],
  water:  ["River","SeaLake"],
  urban:  ["Residential","Industrial","Highway"],
};

export default function BreakdownCards({ job }) {
  if (!job) return null;
  const { groups, detailed } = job.land_use_classification;

  const allGroupMembers = {
    forest: GROUP_MEMBERS.forest,
    water:  GROUP_MEMBERS.water,
    urban:  GROUP_MEMBERS.urban,
    other:  Object.keys(detailed).filter(
      (k) => !GROUP_MEMBERS.forest.includes(k) && !GROUP_MEMBERS.water.includes(k) && !GROUP_MEMBERS.urban.includes(k)
    ),
  };

  return (
    <div className="breakdown-grid">
      {["forest","water","urban","other"].map((grp) => {
        const g = groups[grp];
        const members = allGroupMembers[grp];
        const domSub = members.reduce(
          (a, b) => (detailed[a]?.percent ?? 0) >= (detailed[b]?.percent ?? 0) ? a : b,
          members[0]
        );

        return (
          <div className="card breakdown-card" key={grp}>
            <div className="breakdown-header">
              <span className="breakdown-name" style={{ color: GROUP_COLORS[grp] }}>
                {grp.charAt(0).toUpperCase() + grp.slice(1)}
              </span>
              <span className="breakdown-pct" style={{ color: GROUP_COLORS[grp] }}>
                {g.percent.toFixed(1)}%
              </span>
            </div>
            <div className="breakdown-sub">
              {members.map((m) => {
                const d = detailed[m] || { percent: 0 };
                const barW = g.percent > 0 ? (d.percent / g.percent * 100) : 0;
                return (
                  <div className="breakdown-sub-item" key={m}>
                    <div className="breakdown-sub-label">
                      <span>
                        {m}
                        {m === domSub && <span className="dominant-badge">top</span>}
                      </span>
                      <span>{d.percent.toFixed(2)}%</span>
                    </div>
                    <div className="breakdown-sub-bar">
                      <div
                        className="breakdown-sub-fill"
                        style={{ width: `${barW.toFixed(1)}%`, background: GROUP_COLORS[grp] }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
