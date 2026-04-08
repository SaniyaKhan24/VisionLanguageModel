from pathlib import Path


BASE_DIR = Path(__file__).resolve().parents[2]
MODEL_PATH = BASE_DIR / "best.pt"
DATASET_CONFIG_PATH = BASE_DIR / "fixed_data.yaml"
DEFAULT_ALLOWED_ORIGIN = "http://localhost:5173"
CAPTION_MODEL_NAME = "Salesforce/blip-image-captioning-base"

