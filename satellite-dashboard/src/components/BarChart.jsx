import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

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

function fmt(n) { return Number(n).toLocaleString(); }

export default function BarChart({ job }) {
  if (!job) return null;
  const { detailed } = job.land_use_classification;

  const entries = Object.entries(detailed).sort((a, b) => b[1].percent - a[1].percent);
  const labels = entries.map(([k]) => k);
  const data = entries.map(([, v]) => v.percent);
  const colors = labels.map((l) => DETAILED_COLORS[l] || "#a855f7");

  const chartData = {
    labels,
    datasets: [{ data, backgroundColor: colors, borderRadius: 4, barThickness: 24 }],
  };

  const options = {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const cls = labels[ctx.dataIndex];
            const info = detailed[cls];
            return ` ${ctx.parsed.x.toFixed(2)}% · ${fmt(info.pixels)} px`;
          },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: "#64748b", callback: (v) => v + "%" },
        grid: { color: "rgba(255,255,255,0.04)" },
      },
      y: {
        ticks: { color: "#e2e8f0", font: { size: 12 } },
        grid: { display: false },
      },
    },
  };

  return (
    <div className="chart-card card">
      <h3>Detailed Classification (All 10 Classes)</h3>
      <div className="bar-chart-container">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}
