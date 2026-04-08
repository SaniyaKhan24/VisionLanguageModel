from __future__ import annotations

import io

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError

from .config import DEFAULT_ALLOWED_ORIGIN, MODEL_PATH
from .inference import InferenceService


if not MODEL_PATH.exists():
    raise RuntimeError(f"YOLO model not found at {MODEL_PATH}")

app = FastAPI(
    title="Satellite Scene Understanding API",
    description="Upload a satellite image, run YOLOv8 OBB inference, and return a scene caption.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[DEFAULT_ALLOWED_ORIGIN, "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

inference_service = InferenceService()


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/predict")
async def predict(file: UploadFile = File(...)) -> dict:
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload a valid image file.")

    content = await file.read()
    try:
        image = Image.open(io.BytesIO(content))
    except UnidentifiedImageError as exc:
        raise HTTPException(status_code=400, detail="Unable to read the uploaded image.") from exc

    return inference_service.predict(image)

