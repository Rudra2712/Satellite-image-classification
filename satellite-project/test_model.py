"""
test_model.py — Quick sanity check for the EuroSAT classification model.
Run: python test_model.py
"""
import sys
import torch
from PIL import Image
from transformers import pipeline as hf_pipeline

MODEL_ID = "cm93/resnet50-eurosat"

print("=" * 60)
cuda_available = torch.cuda.is_available()
device = 0 if cuda_available else -1
print(f"CUDA available: {cuda_available}, device: {device}")
print(f"Loading model: {MODEL_ID}")
print("=" * 60)

pipe = hf_pipeline("image-classification", model=MODEL_ID, top_k=10, device=device)
print("Model loaded OK!")

# ── Test 1: Solid green (should lean Forest/Vegetation)
green_img = Image.new("RGB", (64, 64), color=(34, 139, 34))
print("\n[Test 1] Solid green image (expected: Forest/Vegetation):")
for r in pipe(green_img):
    bar = "#" * int(r["score"] * 30)
    print(f"  {r['label']:30s} {r['score']*100:5.1f}%  {bar}")

# ── Test 2: Solid blue (should lean River/SeaLake)
blue_img = Image.new("RGB", (64, 64), color=(0, 100, 200))
print("\n[Test 2] Solid blue image (expected: River/SeaLake):")
for r in pipe(blue_img):
    bar = "#" * int(r["score"] * 30)
    print(f"  {r['label']:30s} {r['score']*100:5.1f}%  {bar}")

# ── Test 3: Solid grey (should lean Industrial/Residential)
grey_img = Image.new("RGB", (64, 64), color=(128, 128, 128))
print("\n[Test 3] Solid grey image (expected: Urban/Industrial):")
for r in pipe(grey_img):
    bar = "#" * int(r["score"] * 30)
    print(f"  {r['label']:30s} {r['score']*100:5.1f}%  {bar}")

print("\n" + "=" * 60)
print("Done. If scores are spread uniformly (all ~10%), the model may not generalize well to plain colour images.")
print("This is normal — EuroSAT was trained on real 64x64 multispectral patches, not plain colours.")
