import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import DonutChart from "./DonutChart";
import BarChart from "./BarChart";
import BreakdownCards from "./BreakdownCards";

function fmt(n) { return Number(n).toLocaleString(); }

// Images smaller than this threshold (in any dimension) get zoomed up
const SMALL_THRESHOLD = 256;
const ZOOM_TARGET_PX  = 560; // lightbox display size in px

function ImageLightbox({ src, origWidth, origHeight, onClose }) {
  const isSmall =
    origWidth > 0 && origHeight > 0 &&
    (origWidth < SMALL_THRESHOLD || origHeight < SMALL_THRESHOLD);

  const scale = isSmall
    ? Math.round(ZOOM_TARGET_PX / Math.max(origWidth, origHeight))
    : null;

  const imgStyle = isSmall
    ? {
        width: origWidth * scale,
        height: origHeight * scale,
        imageRendering: "pixelated",
        borderRadius: 12,
        boxShadow: "0 24px 80px rgba(0,0,0,0.8)",
        cursor: "default",
        maxWidth: "90vw",
        maxHeight: "90vh",
      }
    : {
        maxWidth: "90vw",
        maxHeight: "90vh",
        borderRadius: 12,
        boxShadow: "0 24px 80px rgba(0,0,0,0.8)",
        cursor: "default",
        imageRendering: "auto",
      };

  return (
    <AnimatePresence>
      <motion.div
        key="overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: "fixed", inset: 0, zIndex: 1000,
          background: "rgba(0,0,0,0.88)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexDirection: "column", gap: 16,
          cursor: "zoom-out",
        }}
      >
        <motion.img
          src={src}
          alt="Full satellite image"
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.85, opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => e.stopPropagation()}
          style={imgStyle}
        />

        {isSmall && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "rgba(59,130,246,0.15)",
              border: "1px solid rgba(59,130,246,0.4)",
              borderRadius: 8, padding: "6px 16px",
              fontSize: "0.82rem", color: "#93c5fd",
              cursor: "default",
            }}
          >
            🔍 Original: {origWidth}×{origHeight}px · Displayed at {scale}× zoom
          </motion.div>
        )}

        <button
          onClick={onClose}
          title="Close"
          style={{
            position: "fixed", top: 20, right: 24,
            background: "rgba(255,255,255,0.1)",
            border: "1px solid rgba(255,255,255,0.2)",
            color: "#fff", borderRadius: "50%",
            width: 40, height: 40, fontSize: "1.2rem",
            cursor: "pointer", display: "flex",
            alignItems: "center", justifyContent: "center",
          }}
        >✕</button>
      </motion.div>
    </AnimatePresence>
  );
}

export default function ResultsPanel({ job }) {
  const [lightbox, setLightbox] = useState(false);
  if (!job) return null;

  const dc = job.dominant_class.toLowerCase();

  // Parse "64x64" → origWidth=64, origHeight=64
  const [origWidth, origHeight] = (job.image_size || "0x0").split("x").map(Number);
  const isSmall =
    origWidth > 0 &&
    (origWidth < SMALL_THRESHOLD || origHeight < SMALL_THRESHOLD);

  return (
    <>
      {lightbox && job.source_image && (
        <ImageLightbox
          src={job.source_image}
          origWidth={origWidth}
          origHeight={origHeight}
          onClose={() => setLightbox(false)}
        />
      )}

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="section-title">📊 Latest Analysis</h2>

        {/* Stat Cards row */}
        <div className="stat-grid">
          {/* Thumbnail — click to open lightbox */}
          {job.source_image && (
            <div
              className="card stat-card"
              title={
                isSmall
                  ? `Click to view (${origWidth}×${origHeight}px — will be zoomed ${Math.round(ZOOM_TARGET_PX / Math.max(origWidth, origHeight))}×)`
                  : "Click to view full image"
              }
              onClick={() => setLightbox(true)}
              style={{ padding: 0, overflow: "hidden", cursor: "zoom-in", position: "relative" }}
            >
              <img
                src={job.source_image}
                alt="Source satellite image"
                style={{
                  width: "100%", height: "100%",
                  objectFit: "cover", display: "block",
                  minHeight: 90,
                  imageRendering: isSmall ? "pixelated" : "auto",
                  transition: "transform 0.25s ease",
                }}
                onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.08)")}
                onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
              />
              {isSmall && (
                <div style={{
                  position: "absolute", bottom: 6, right: 6,
                  background: "rgba(0,0,0,0.7)",
                  border: "1px solid rgba(59,130,246,0.5)",
                  color: "#93c5fd", fontSize: "0.65rem",
                  padding: "2px 6px", borderRadius: 4,
                  pointerEvents: "none",
                }}>
                  🔍 {origWidth}×{origHeight}px
                </div>
              )}
            </div>
          )}

          <div className="card stat-card">
            <div className="stat-label">Dominant Class</div>
            <div className={`stat-value ${dc}`}>{job.dominant_class}</div>
          </div>
          <div className="card stat-card">
            <div className="stat-label">Dominant Detailed</div>
            <div className="stat-value" style={{ fontSize: "1.1rem" }}>{job.dominant_detailed}</div>
          </div>
          <div className="card stat-card">
            <div className="stat-label">Image Size</div>
            <div className="stat-value">{job.image_size}</div>
          </div>
          <div className="card stat-card">
            <div className="stat-label">Total Pixels</div>
            <div className="stat-value">{fmt(job.total_pixels)}</div>
          </div>
        </div>

        {/* Charts */}
        <div className="charts-row">
          <DonutChart job={job} />
          <BarChart job={job} />
        </div>

        {/* Breakdown */}
        <BreakdownCards job={job} />
      </motion.section>
    </>
  );
}
