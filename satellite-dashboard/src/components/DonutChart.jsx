import { useState, useRef } from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const GROUP_COLORS = {
  forest: "#22c55e",
  water:  "#3b82f6",
  urban:  "#f97316",
  other:  "#a855f7",
};
const DETAILED_COLORS = {
  Forest:               "#22c55e",
  HerbaceousVegetation: "#4ade80",
  AnnualCrop:           "#86efac",
  PermanentCrop:        "#bbf7d0",
  Pasture:              "#16a34a",
  River:                "#3b82f6",
  SeaLake:              "#60a5fa",
  Residential:          "#f97316",
  Industrial:           "#fb923c",
  Highway:              "#fdba74",
};
const GROUP_MEMBERS = {
  forest: ["Forest","HerbaceousVegetation","Pasture","AnnualCrop","PermanentCrop"],
  water:  ["River","SeaLake"],
  urban:  ["Residential","Industrial","Highway"],
};

export default function DonutChart({ job }) {
  const [drillGroup, setDrillGroup] = useState(null);

  if (!job) return null;
  const { groups, detailed } = job.land_use_classification;
  const domGroup = job.dominant_class.toLowerCase();

  // Build chart data
  let labels, data, colors, centerLabel, centerPct;
  if (drillGroup && GROUP_MEMBERS[drillGroup]) {
    const members = GROUP_MEMBERS[drillGroup];
    labels = members;
    data = members.map((m) => detailed[m]?.percent ?? 0);
    colors = members.map((m) => DETAILED_COLORS[m]);
    const maxIdx = data.indexOf(Math.max(...data));
    centerLabel = labels[maxIdx];
    centerPct = data[maxIdx]?.toFixed(1) + "%";
  } else {
    labels = ["Forest", "Water", "Urban", "Other"];
    data = [groups.forest.percent, groups.water.percent, groups.urban.percent, groups.other.percent];
    colors = [GROUP_COLORS.forest, GROUP_COLORS.water, GROUP_COLORS.urban, GROUP_COLORS.other];
    centerLabel = job.dominant_class;
    centerPct = groups[domGroup]?.percent.toFixed(1) + "%";
    const centerColor = GROUP_COLORS[domGroup] || "#e2e8f0";
  }

  const chartData = {
    labels,
    datasets: [{ data, backgroundColor: colors, borderWidth: 0, hoverOffset: 8 }],
  };
  const options = {
    responsive: true,
    cutout: "65%",
    plugins: {
      legend: { display: true, position: "bottom", labels: { color: "#94a3b8", padding: 12, font: { size: 12 } } },
      tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.parsed.toFixed(2)}%` } },
    },
    onClick: drillGroup
      ? null
      : (_, elements) => {
          if (!elements.length) return;
          const g = ["forest","water","urban","other"][elements[0].index];
          if (GROUP_MEMBERS[g]) setDrillGroup(g);
        },
  };

  return (
    <div className="chart-card card">
      <h3>Land Use Groups</h3>
      {drillGroup && (
        <button className="back-btn" onClick={() => setDrillGroup(null)}>← Back</button>
      )}
      <div className="chart-container">
        <Doughnut data={chartData} options={options} />
        <div className="chart-center-label">
          <div className="dom-class" style={{ color: GROUP_COLORS[drillGroup || domGroup] || "#e2e8f0" }}>
            {centerLabel}
          </div>
          <div className="dom-pct">{centerPct}</div>
        </div>
      </div>
    </div>
  );
}
