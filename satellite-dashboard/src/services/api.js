const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

export async function checkHealth() {
  const res = await fetch(`${API}/health`);
  if (!res.ok) throw new Error("API offline");
  return res.json();
}

export async function analyzeImage(file) {
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`${API}/analyze`, { method: "POST", body: form });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Server error");
  return data;
}

export async function getJobs() {
  const res = await fetch(`${API}/jobs`);
  if (!res.ok) throw new Error("Failed to fetch jobs");
  return res.json();
}

export async function deleteJob(id) {
  const res = await fetch(`${API}/jobs/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete job");
  return res.json();
}
