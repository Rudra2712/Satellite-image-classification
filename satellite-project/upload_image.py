"""
upload_image.py
---------------
Handles uploading a local image file to Cloudinary.
Returns the secure HTTPS URL of the uploaded image.
Credentials loaded from .env file.
"""

import os
import cloudinary
import cloudinary.uploader
from dotenv import load_dotenv

# Load environment variables
load_dotenv()


def upload_to_cloudinary(local_file_path: str) -> str:
    """
    Upload a local image file to Cloudinary.

    Parameters
    ----------
    local_file_path : str
        Absolute or relative path to the image file on disk.

    Returns
    -------
    str
        The secure HTTPS URL of the uploaded image.

    Raises
    ------
    Exception
        If the upload fails for any reason (network, auth, etc.).
    """
    # Configure Cloudinary credentials from environment
    cloudinary.config(
        cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
        api_key=os.getenv("CLOUDINARY_API_KEY"),
        api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    )

    try:
        response = cloudinary.uploader.upload(local_file_path)
        return response["secure_url"]
    except Exception as e:
        raise Exception(f"Cloudinary upload failed: {e}")
