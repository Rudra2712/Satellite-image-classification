import { useState, useEffect } from "react";
import { checkHealth } from "../services/api";

export default function Navbar() {
  const [status, setStatus] = useState("checking"); // "checking" | "online" | "db-offline" | "offline"

  useEffect(() => {
    async function poll() {
      try {
        const data = await checkHealth();
        setStatus(data.db === "connected" ? "online" : "db-offline");
      } catch {
        setStatus("offline");
      }
    }
    poll();
    const id = setInterval(poll, 30000);
    return () => clearInterval(id);
  }, []);

  const label =
    status === "checking"   ? "Checking API…"          :
    status === "online"     ? "API Connected"           :
    status === "db-offline" ? "API Online · DB Offline" :
                              "API Offline";

  return (
    <header className="header">
      <div className="header-left">
        <h1>🛰️ SatelliteIQ</h1>
        <p>Land Use Classification</p>
      </div>
      <div className="status-badge">
        <span className={`status-dot ${status === "online" ? "online" : ""}`} />
        <span>{label}</span>
      </div>
    </header>
  );
}
