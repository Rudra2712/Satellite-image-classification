import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { analyzeImage } from "../services/api";

const STAGES = [
  "Uploading to Cloudinary…",
  "Running Classification…",
  "Saving to Database…",
];

export default function UploadPanel({ onResult }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  const [status, setStatus] = useState({ msg: "", type: "" }); // type: "" | "error" | "success"
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);
  const timerRef = useRef(null);

  function handleFile(f) {
    if (!f) return;
    setFile(f);
    setStatus({ msg: "", type: "" });
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(f);
  }

  function onDrop(e) {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
  }

  async function handleAnalyze() {
    if (!file) return;
    setLoading(true);
    setStageIdx(0);
    setStatus({ msg: "", type: "" });

    timerRef.current = setInterval(() => {
      setStageIdx((i) => Math.min(i + 1, STAGES.length - 1));
    }, 3000);

    try {
      const result = await analyzeImage(file);
      clearInterval(timerRef.current);
      setStatus({ msg: `Job ${result.job_id.slice(0, 8)}… completed ✓`, type: "success" });
      onResult(result);
      // reset
      setTimeout(() => {
        setFile(null);
        setPreview(null);
        setStatus({ msg: "", type: "" });
      }, 2500);
    } catch (err) {
      clearInterval(timerRef.current);
      setStatus({ msg: err.message, type: "error" });
    } finally {
      setLoading(false);
      setStageIdx(0);
    }
  }

  return (
    <section className="upload-panel card">
      {/* Drop zone */}
      <div
        className={`drop-zone ${dragOver ? "drag-over" : ""}`}
        onClick={() => !loading && fileInputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        <AnimatePresence mode="wait">
          {preview ? (
            <motion.img
              key="preview"
              src={preview}
              alt="Preview"
              className="preview-img"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            />
          ) : (
            <motion.div
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}
            >
              <div className="drop-zone-icon">📡</div>
              <div className="drop-zone-text">Drag a satellite image here or click to browse</div>
              <div className="drop-zone-formats">Accepted formats: JPG, PNG, TIF</div>
            </motion.div>
          )}
        </AnimatePresence>
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.tif,.tiff"
          style={{ display: "none" }}
          onChange={(e) => e.target.files.length && handleFile(e.target.files[0])}
        />
      </div>

      {/* Actions row */}
      <div className="upload-actions">
        <button
          className="btn-analyze"
          disabled={!file || loading}
          onClick={handleAnalyze}
          style={status.type === "success" ? { background: "#22c55e" } : {}}
        >
          {loading ? (
            <><span className="spinner" /> {STAGES[stageIdx]}</>
          ) : status.type === "success" ? (
            "Analysis Complete ✓"
          ) : (
            "Analyze Image"
          )}
        </button>
        {status.msg && (
          <span className={`upload-status ${status.type}`}>{status.msg}</span>
        )}
      </div>
    </section>
  );
}
