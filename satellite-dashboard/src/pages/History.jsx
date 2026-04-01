import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import JobCard from "../components/JobCard";
import SkeletonCard from "../components/SkeletonCard";
import { getJobs, deleteJob } from "../services/api";

export default function History() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiOffline, setApiOffline] = useState(false);
  const navigate = useNavigate();

  async function load() {
    setLoading(true);
    try {
      const data = await getJobs();
      setJobs(data.jobs || []);
      setApiOffline(false);
    } catch {
      setApiOffline(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(id) {
    try {
      await deleteJob(id);
      setJobs((prev) => prev.filter((j) => j.job_id !== id));
    } catch (err) {
      alert("Failed to delete: " + err.message);
    }
  }

  function handleCardClick(job) {
    navigate("/", { state: { job } });
  }

  return (
    <div className="container">
      {apiOffline && (
        <div className="offline-banner">
          ⚠️ Cannot reach the API. Make sure <code>python app.py</code> is running.
        </div>
      )}

      <h2 className="section-title">
        🕒 Analysis History
        <span className="count-badge">{jobs.length}</span>
      </h2>

      {loading ? (
        <div className="history-grid">
          <SkeletonCard /><SkeletonCard /><SkeletonCard />
          <SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          No analyses yet —{" "}
          <a href="/" onClick={(e) => { e.preventDefault(); navigate("/"); }}>
            upload your first image
          </a>
          .
        </div>
      ) : (
        <div className="history-grid">
          {jobs.map((job) => (
            <JobCard
              key={job.job_id}
              job={job}
              onClick={() => handleCardClick(job)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
