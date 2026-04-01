import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import UploadPanel from "../components/UploadPanel";
import ResultsPanel from "../components/ResultsPanel";
import { getJobs } from "../services/api";

export default function Dashboard() {
  const [result, setResult] = useState(null);
  const [apiOffline, setApiOffline] = useState(false);
  const location = useLocation();

  // If navigated here from History with a pre-loaded job
  useEffect(() => {
    if (location.state?.job) {
      setResult(location.state.job);
    }
  }, [location.state]);

  // Auto-load latest job on first mount
  useEffect(() => {
    async function load() {
      try {
        const data = await getJobs();
        const fetched = data.jobs || [];
        if (fetched.length > 0) setResult((prev) => prev ?? fetched[0]);
        setApiOffline(false);
      } catch {
        setApiOffline(true);
      }
    }
    load();
  }, []);

  function handleNewResult(job) {
    setResult(job);
    setTimeout(() => {
      document.getElementById("results-anchor")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }

  return (
    <div className="container">
      {apiOffline && (
        <div className="offline-banner">
          ⚠️ Cannot reach the API at <strong>{import.meta.env.VITE_API_URL}</strong>. Make sure <code>python app.py</code> is running.
        </div>
      )}

      <UploadPanel onResult={handleNewResult} />

      <div id="results-anchor" />
      <ResultsPanel job={result} />
    </div>
  );
}
