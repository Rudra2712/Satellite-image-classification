# 🛰️ SatelliteIQ — Satellite Image Classification Platform

SatelliteIQ is a robust, end-to-end satellite imagery analysis platform. It leverages state-of-the-art Deep Learning models to provide land-use classification (EuroSAT) while maintaining a persistent historical record of every analysis.

---

## 🚀 Features

- **Deep Learning Inference**: Powered by the `cm93/resnet50-eurosat` model from HuggingFace to classify land into 10 categories (Forest, Urban, Water, Crops, etc.).
- **Cloud-Native Storage**: Automatically uploads analyzed images to **Cloudinary** for secure visual access.
- **Persistent History**: Results are stored in **MongoDB Atlas**, allowing you to fetch, review, and delete previous analysis jobs.
- **Integrated Dashboard**: A built-in high-performance HTML/JS dashboard for real-time interaction.
- **GPU Accelerated**: Automatically detects and utilizes NVIDIA CUDA for lightning-fast inference, falling back to CPU when necessary.

---

## 🔍 How it Works

SatelliteIQ is designed as a **data-driven pipeline**. It uses **Flask (REST API)** to handle requests and **HuggingFace Transformers** to execute AI classification. The core logic ensures that every image is safely stored before analysis and tracked forever after analysis.

### The Analysis Flow (Step-by-Step):

1.  **User Input**: A user uploads a satellite image (JPG/PNG/TIF) through the **SatelliteIQ Dashboard**.
2.  **Temporary Storage**: `app.py` receives the file and saves it locally in the `tmp/` directory for immediate processing.
3.  **Pipeline Orchestration**: The `run_pipeline()` function triggers the following asynchronous steps:
    -   **Step 1: Cloud Storage**: `upload_image.py` sends the image to **Cloudinary**. This provides a secure HTTPS permanent URL.
    -   **Step 2: AI Classification**: `classify.py` loads the EuroSAT model (`resnet50-eurosat`).
        -   It converts the image to the correct color space (RGB).
        -   It runs a probability pass to determine land-use (e.g., *Is this 80% Forest or 20% Highway?*).
        -   It maps specific classes into broad groups like **Forest**, **Urban**, and **Water**.
    -   **Step 3: Database Persistence**: After the AI finishes, a unique `job_id` is created. All data (Source URL, Image Metadata, and Land-Use Confidence Scores) are inserted into **MongoDB Atlas**.
4.  **Final Response**: The API sends a JSON response back to the Dashboard, which renders charts and a "Dominant Land-Use" report.

---

## 📂 Project Structure

- `app.py`: Flask REST API server exposing the classification and history endpoints.
- `pipeline.py`: Orchestrator that coordinates image uploads, AI analysis, and database storage.
- `classify.py`: Core AI engine using HuggingFace Transformers and PyTorch.
- `upload_image.py`: Dedicated utility for Cloudinary asset management.
- `dashboard.html`: Single-page interactive dashboard for the end-user.
- `requirements.txt`: List of Python dependencies.

---

## 🛠️ Installation & Setup

### 1. Prerequisite Packages
Install the required Python dependencies:
```bash
pip install -r requirements.txt
```

### 2. Environment Configuration
Create a `.env` file in the project root with the following variables:
```env
# Cloudinary Credentials
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# MongoDB Atlas
MONGODB_URI=your_mongodb_connection_string
DB_NAME=satellite_db
COLLECTION_NAME=jobs

# HuggingFace (Optional)
HUGGINGFACEHUB_API_TOKEN=your_token
HF_MODEL_ID=cm93/resnet50-eurosat
```

### 3. Running the Server
Start the Flask API server:
```bash
python app.py
```
The server will be available at `http://127.0.0.1:5000`. You can access the **Dashboard** directly at:
`http://127.0.0.1:5000/dashboard`

---

## 📡 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Check API and Database status. |
| `POST` | `/analyze` | Upload a satellite image for analysis (multipart/form-data). |
| `GET` | `/jobs` | Retrieve all historical analysis jobs. |
| `GET` | `/jobs/<id>` | Fetch detailed results for a specific job. |
| `DELETE` | `/jobs/<id>` | Remove a job record from the database. |
| `GET` | `/dashboard` | Serve the interactive frontend. |

---

## 🌲 Classification Categories
The platform classifies images into the following **EuroSAT** groups:
- **Forest**: Forest, Herbaceous Vegetation.
- **Urban**: Residential, Industrial, Highway.
- **Water**: River, Sea/Lake.
- **Other**: Pasture, Annual Crops, Permanent Crops.

---

*Developed for the Satellite Image Classification Cloud Project (Ass_2).*
