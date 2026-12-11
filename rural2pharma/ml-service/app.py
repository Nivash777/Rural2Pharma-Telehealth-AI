import io
import os
import sys
from fastapi import FastAPI, File, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SKIN_MODEL_DIR = os.path.join(BASE_DIR, "models", "skin")
sys.path.insert(0, SKIN_MODEL_DIR)

# Loads EfficientNet-B0 checkpoint, metadata, and transforms once at startup
import inference  # noqa: E402

app = FastAPI(title="Rural2Pharma Skin ML Service", version="1.0.0")

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/jpg", "image/png"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


@app.get("/health")
def health():
    return {
        "status": "ok",
        "model": inference.metadata.get("model_name", "EfficientNet-B0"),
        "num_classes": len(inference.class_to_idx),
        "device": str(inference.device),
    }


@app.post("/predict/skin")
async def predict_skin(file: UploadFile = File(...)):
    if not file or not file.content_type or file.content_type.lower() not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Invalid file type. Only JPG, JPEG, and PNG images are supported.",
        )

    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(contents) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=400,
            detail="File size exceeds the 10 MB limit.",
        )

    try:
        image = Image.open(io.BytesIO(contents)).convert("RGB")
    except (UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted image file.",
        )

    try:
        image_tensor = inference.transform(image).unsqueeze(0).to(inference.device)
        with inference.torch.no_grad():
            outputs = inference.model(image_tensor)
            probabilities = inference.torch.softmax(outputs, dim=1)[0]

        top_k = min(3, len(inference.class_to_idx))
        values, indices = inference.torch.topk(probabilities, top_k)

        predictions = [
            {
                "category": inference.idx_to_class[index.item()],
                "confidence_percent": round(confidence.item() * 100, 2),
            }
            for confidence, index in zip(values, indices)
        ]

        return {
            "model": inference.metadata.get("model_name", "EfficientNet-B0"),
            "predictions": predictions,
            "warning": inference.metadata.get(
                "usage_warning",
                "Research prototype only. Not a medical diagnostic tool. Professional evaluation is required.",
            ),
        }
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to run skin image inference.",
        )
