"""
classify.py
-----------
Loads the EuroSAT pretrained model from HuggingFace once at startup
and runs land-use classification inference on a given image.

Model: cm93/resnet50-eurosat
Note: first run may download model weights from HuggingFace.

GPU: Automatically uses CUDA if available, falls back to CPU.
"""

import os
import uuid
from datetime import datetime, timezone

import torch
from dotenv import load_dotenv
from PIL import Image
from transformers import pipeline as hf_pipeline

load_dotenv()

print("=" * 60)
cuda_available = torch.cuda.is_available()
print(f"[classify] torch.cuda.is_available() = {cuda_available}")
if cuda_available:
    print(f"[classify] GPU Device: {torch.cuda.get_device_name(0)}")
else:
    print("[classify] No CUDA GPU detected - running on CPU")
print("=" * 60)

# Auto-select device: GPU (0) if CUDA available, else CPU (-1)
device = 0 if cuda_available else -1

# Optional token for private/gated models
hf_token = os.getenv("HUGGINGFACEHUB_API_TOKEN") or None

# Load model lazily so API startup does not crash if model download/load fails.
MODEL_ID = os.getenv("HF_MODEL_ID", "cm93/resnet50-eurosat")
pipe = None
pipe_load_error = None


def _get_pipeline():
    """Lazily load and cache the HuggingFace image classification pipeline."""
    global pipe, pipe_load_error
    if pipe is not None:
        return pipe

    print(f"[classify] Loading model: {MODEL_ID}")
    print(f"[classify] Device: {'CUDA:0 (GPU)' if device == 0 else 'CPU'}")
    try:
        pipe = hf_pipeline(
            "image-classification",
            model=MODEL_ID,
            device=device,
            top_k=10,
            token=hf_token,
        )
        print("[classify] Model loaded successfully")
        print("=" * 60)
        return pipe
    except Exception as exc:
        pipe_load_error = str(exc)
        print(f"[classify] Model load failed: {pipe_load_error}")
        return None


# Try once at startup, but keep app alive if this fails.
_get_pipeline()

FOREST_CLASSES = [
    "Forest",
    "HerbaceousVegetation",
    "Pasture",
    "AnnualCrop",
    "PermanentCrop",
]
WATER_CLASSES = ["River", "SeaLake"]
URBAN_CLASSES = ["Residential", "Industrial", "Highway"]

ALL_CLASSES = [
    "Forest",
    "HerbaceousVegetation",
    "AnnualCrop",
    "PermanentCrop",
    "Pasture",
    "River",
    "SeaLake",
    "Residential",
    "Industrial",
    "Highway",
]


def _get_group(label: str) -> str:
    """Return the group name for a given EuroSAT class label."""
    if label in FOREST_CLASSES:
        return "forest"
    if label in WATER_CLASSES:
        return "water"
    if label in URBAN_CLASSES:
        return "urban"
    return "other"


def _normalize_label(label: str) -> str:
    """Normalize labels like 'Annual Crop'/'annual_crop' to 'annualcrop'."""
    return "".join(ch for ch in label.lower() if ch.isalnum())


LABEL_ALIAS_MAP = {
    "annualcrop": "AnnualCrop",
    "forest": "Forest",
    "herbaceousvegetation": "HerbaceousVegetation",
    "highway": "Highway",
    "industrial": "Industrial",
    "pasture": "Pasture",
    "permanentcrop": "PermanentCrop",
    "residential": "Residential",
    "river": "River",
    "sealake": "SeaLake",
}


def classify_image(image_source: str, cloudinary_url: str) -> dict:
    """Classify a satellite image using the EuroSAT model."""
    img = Image.open(image_source).convert("RGB")
    width, height = img.size
    total_pixels = width * height

    pipeline_obj = _get_pipeline()
    if pipeline_obj is None:
        raise RuntimeError(
            "Image model failed to load. Check model id/network/token settings. "
            f"Original error: {pipe_load_error}"
        )

    results = pipeline_obj(img)

    score_map = {}
    for r in results:
        raw_label = str(r["label"])
        canonical_label = LABEL_ALIAS_MAP.get(_normalize_label(raw_label), raw_label)
        score_map[canonical_label] = round(float(r["score"]) * 100, 2)

    for cls in ALL_CLASSES:
        if cls not in score_map:
            score_map[cls] = 0.0

    detailed = {}
    for cls in ALL_CLASSES:
        pct = score_map[cls]
        detailed[cls] = {
            "percent": pct,
            "pixels": round(pct / 100 * total_pixels),
        }

    groups = {"forest": 0.0, "water": 0.0, "urban": 0.0, "other": 0.0}
    for cls, pct in score_map.items():
        groups[_get_group(cls)] += pct

    groups_result = {}
    for grp in ["forest", "water", "urban", "other"]:
        pct = round(groups[grp], 2)
        groups_result[grp] = {
            "percent": pct,
            "pixels": round(pct / 100 * total_pixels),
        }

    dominant_group = max(groups, key=groups.get).capitalize()
    dominant_detailed = max(score_map, key=score_map.get)

    return {
        "job_id": str(uuid.uuid4()),
        "source_image": cloudinary_url,
        "image_size": f"{width}x{height}",
        "total_pixels": total_pixels,
        "dominant_class": dominant_group,
        "dominant_detailed": dominant_detailed,
        "analyzed_at": datetime.now(timezone.utc).isoformat(),
        "land_use_classification": {
            "groups": groups_result,
            "detailed": detailed,
        },
    }
