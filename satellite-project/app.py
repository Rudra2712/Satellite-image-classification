"""
app.py
------
Flask REST API server.
Connects to MongoDB Atlas on startup.
Exposes endpoints for the dashboard to upload images and fetch history.
"""

import os
import cloudinary
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from pymongo import MongoClient
from dotenv import load_dotenv

from pipeline import run_pipeline

# ──────────────────────────────────────────────────────────────
# Startup — load env, configure services
# ──────────────────────────────────────────────────────────────
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Configure Cloudinary
cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
)

# Connect to MongoDB Atlas
mongo_client = None
db = None
jobs_collection = None


def _ensure_db_connection() -> bool:
    """Create a MongoDB connection only when needed."""
    global mongo_client, db, jobs_collection
    if jobs_collection is not None:
        return True

    mongo_uri = os.getenv("MONGODB_URI")
    if not mongo_uri:
        return False

    try:
        mongo_client = MongoClient(
            mongo_uri,
            serverSelectionTimeoutMS=3000,
            connectTimeoutMS=3000,
            socketTimeoutMS=3000,
        )
        mongo_client.admin.command("ping")
        db = mongo_client[os.getenv("DB_NAME", "satellite_db")]
        jobs_collection = db[os.getenv("COLLECTION_NAME", "jobs")]
        print("[OK] Connected to MongoDB Atlas")
        return True
    except Exception as e:
        print(f"[WARN] MongoDB connection failed: {e}")
        print("   Server will continue with DB features disabled.")
        return False

# Ensure tmp directory exists for temp file storage
TEMP_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "tmp")
os.makedirs(TEMP_DIR, exist_ok=True)

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "tif", "tiff"}


def _allowed_file(filename: str) -> bool:
    """Check if the file extension is allowed."""
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


# ──────────────────────────────────────────────────────────────
# Routes
# ──────────────────────────────────────────────────────────────

@app.route("/health", methods=["GET"])
def health():
    """Health-check endpoint."""
    db_status = "connected" if _ensure_db_connection() else "disconnected"
    return jsonify({"status": "ok", "db": db_status})


@app.route("/", methods=["GET"])
def root():
    """Simple root endpoint to avoid 404 noise in browser console."""
    return jsonify({
        "message": "SatelliteIQ API is running",
        "dashboard": "/dashboard",
        "health": "/health",
        "analyze": "/analyze",
        "jobs": "/jobs",
    })


@app.route("/dashboard", methods=["GET"])
def dashboard():
    """Serve the dashboard HTML file via HTTP to avoid file:// CORS issues."""
    return send_from_directory(os.path.dirname(os.path.abspath(__file__)), "dashboard.html")


@app.route("/analyze", methods=["POST"])
def analyze():
    """
    Accept a satellite image upload, run the full pipeline,
    and return the classification result.
    """
    # Validate file presence
    if "image" not in request.files:
        return jsonify({"error": "No image file provided. Use field name 'image'."}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "No file selected."}), 400

    # Validate extension
    if not _allowed_file(file.filename):
        return jsonify({
            "error": f"Invalid file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        }), 400

    # Save to temp location
    temp_path = os.path.join(TEMP_DIR, file.filename)
    try:
        file.save(temp_path)
        result = run_pipeline(temp_path)
        return jsonify(result), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        # Always clean up the temp file
        if os.path.exists(temp_path):
            os.remove(temp_path)


@app.route("/jobs", methods=["GET"])
def get_jobs():
    """Return all analysis jobs, newest first."""
    if not _ensure_db_connection():
        return jsonify({"error": "Database not connected."}), 503

    try:
        cursor = jobs_collection.find().sort("analyzed_at", -1)
        jobs = []
        for doc in cursor:
            doc.pop("_id", None)
            jobs.append(doc)
        return jsonify({"jobs": jobs, "total": len(jobs)})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/jobs/<job_id>", methods=["GET"])
def get_job(job_id):
    """Return a single job by its job_id."""
    if not _ensure_db_connection():
        return jsonify({"error": "Database not connected."}), 503

    try:
        doc = jobs_collection.find_one({"job_id": job_id})
        if doc is None:
            return jsonify({"error": "not found"}), 404
        doc.pop("_id", None)
        return jsonify(doc)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/jobs/<job_id>", methods=["DELETE"])
def delete_job(job_id):
    """Delete a single job by its job_id."""
    if not _ensure_db_connection():
        return jsonify({"error": "Database not connected."}), 503

    try:
        result = jobs_collection.delete_one({"job_id": job_id})
        if result.deleted_count == 0:
            return jsonify({"error": "not found"}), 404
        return jsonify({"deleted": True})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ──────────────────────────────────────────────────────────────
# Run server
# ──────────────────────────────────────────────────────────────
if __name__ == "__main__":
    print("[START] SatelliteIQ API server on http://127.0.0.1:5000")
    app.run(debug=False, use_reloader=False, host="0.0.0.0", port=5000)
