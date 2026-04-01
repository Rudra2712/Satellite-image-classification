"""
pipeline.py
-----------
Orchestrates the full pipeline:
  Step 1 — Upload image to Cloudinary
  Step 2 — Run local EuroSAT classification
  Step 3 — Save result to MongoDB Atlas
Returns the result dict so app.py can send it back to the dashboard.
"""

import os
import copy
from pymongo import MongoClient
from dotenv import load_dotenv

from upload_image import upload_to_cloudinary
from classify import classify_image

# Load environment variables
load_dotenv()


def run_pipeline(local_image_path: str) -> dict:
    """
    Run the full analysis pipeline on a satellite image.

    Parameters
    ----------
    local_image_path : str
        Path to the image file on disk.

    Returns
    -------
    dict
        The classification result (without MongoDB _id).

    Raises
    ------
    Exception
        If any pipeline step fails.
    """
    # Step 1 — Upload to Cloudinary
    print("[ 1/3 ] Uploading to Cloudinary...")
    try:
        cloudinary_url = upload_to_cloudinary(local_image_path)
    except Exception as e:
        raise Exception(f"Pipeline Step 1 failed (Cloudinary upload): {e}")

    # Step 2 — Run classification
    print("[ 2/3 ] Running classification...")
    try:
        result = classify_image(local_image_path, cloudinary_url)
    except Exception as e:
        raise Exception(f"Pipeline Step 2 failed (Classification): {e}")

    # Step 3 — Save to MongoDB Atlas
    print("[ 3/3 ] Saving to MongoDB...")
    try:
        client = MongoClient(os.getenv("MONGODB_URI"))
        db = client[os.getenv("DB_NAME", "satellite_db")]
        collection = db[os.getenv("COLLECTION_NAME", "jobs")]

        # Insert a copy so pymongo's _id doesn't pollute the original
        result_copy = copy.deepcopy(result)
        collection.insert_one(result_copy)
    except Exception as e:
        raise Exception(f"Pipeline Step 3 failed (MongoDB save): {e}")

    print(f"Done — job_id: {result['job_id']}")
    return result
