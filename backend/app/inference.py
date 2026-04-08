from __future__ import annotations

import base64
import io
from collections import Counter
from pathlib import Path
from typing import Any

import numpy as np
import yaml
from PIL import Image
from ultralytics import YOLO

from .config import CAPTION_MODEL_NAME, DATASET_CONFIG_PATH, MODEL_PATH


class InferenceService:
    def __init__(self) -> None:
        self.class_names = self._load_class_names(DATASET_CONFIG_PATH)
        self.detector = YOLO(str(MODEL_PATH))
        self.caption_processor = None
        self.caption_model = None
        self.caption_error = None
        self._load_captioner()

    def _load_class_names(self, yaml_path: Path) -> dict[int, str]:
        if not yaml_path.exists():
            return {}

        with yaml_path.open("r", encoding="utf-8") as handle:
            data = yaml.safe_load(handle) or {}

        raw_names = data.get("names", {})
        if isinstance(raw_names, list):
            return {idx: str(name) for idx, name in enumerate(raw_names)}
        if isinstance(raw_names, dict):
            return {int(idx): str(name) for idx, name in raw_names.items()}
        return {}

    def _load_captioner(self) -> None:
        try:
            from transformers import BlipForConditionalGeneration, BlipProcessor

            self.caption_processor = BlipProcessor.from_pretrained(CAPTION_MODEL_NAME)
            self.caption_model = BlipForConditionalGeneration.from_pretrained(
                CAPTION_MODEL_NAME
            )
        except Exception as exc:  # pragma: no cover - environment dependent
            self.caption_error = str(exc)
            self.caption_processor = None
            self.caption_model = None

    def predict(self, image: Image.Image) -> dict[str, Any]:
        image = image.convert("RGB")
        results = self.detector.predict(image, verbose=False)
        result = results[0] if results else None
        detections = self._extract_detections(result)
        caption = self._generate_caption(image, detections)
        reasoning = self._build_reasoning(detections)
        annotated_image = self._render_annotated_image(result)

        return {
            "caption": caption,
            "reasoning": reasoning,
            "detections": detections,
            "annotated_image": annotated_image,
            "blip_enabled": self.caption_model is not None,
            "caption_fallback_reason": self.caption_error,
        }

    def _extract_detections(self, result: Any) -> list[dict[str, Any]]:
        if result is None:
            return []

        obb = getattr(result, "obb", None)
        if obb is None or obb.cls is None or len(obb.cls) == 0:
            return []

        polygons = obb.xyxyxyxy.cpu().numpy().tolist()
        confidences = obb.conf.cpu().numpy().tolist()
        classes = obb.cls.cpu().numpy().astype(int).tolist()

        detections: list[dict[str, Any]] = []
        for index, (polygon, confidence, class_id) in enumerate(
            zip(polygons, confidences, classes, strict=False)
        ):
            points = [{"x": round(point[0], 2), "y": round(point[1], 2)} for point in polygon]
            detections.append(
                {
                    "id": index + 1,
                    "label": self.class_names.get(class_id, f"class_{class_id}"),
                    "class_id": class_id,
                    "confidence": round(float(confidence), 4),
                    "polygon": points,
                }
            )

        detections.sort(key=lambda item: item["confidence"], reverse=True)
        return detections

    def _generate_caption(
        self, image: Image.Image, detections: list[dict[str, Any]]
    ) -> str:
        if self.caption_processor and self.caption_model:
            try:
                inputs = self.caption_processor(images=image, return_tensors="pt")
                output = self.caption_model.generate(**inputs, max_new_tokens=35)
                return self.caption_processor.decode(output[0], skip_special_tokens=True)
            except Exception as exc:  # pragma: no cover - environment dependent
                self.caption_error = str(exc)

        return self._fallback_caption(detections)

    def _fallback_caption(self, detections: list[dict[str, Any]]) -> str:
        if not detections:
            return "No confident objects were detected in the uploaded satellite image."

        counts = Counter(item["label"] for item in detections)
        top_items = counts.most_common(3)
        described = ", ".join(
            f"{count} {label}{'' if count == 1 else 's'}" for label, count in top_items
        )
        return (
            "Satellite scene with detected objects including "
            f"{described}. Rotated object localization suggests an aerial view with structured targets."
        )

    def _build_reasoning(self, detections: list[dict[str, Any]]) -> list[str]:
        if not detections:
            return [
                "The YOLOv8 OBB model did not find any objects above the confidence threshold.",
                "Try a clearer crop or an image with more visible man-made structures.",
            ]

        counts = Counter(item["label"] for item in detections)
        strongest = detections[0]
        reasons = [
            f"The scene contains {len(detections)} detected object(s) across {len(counts)} class(es).",
            f"The highest-confidence detection is '{strongest['label']}' with confidence {strongest['confidence']:.2%}.",
        ]

        if counts:
            summary = ", ".join(
                f"{label}: {count}" for label, count in counts.most_common(5)
            )
            reasons.append(f"Detected class distribution suggests the scene includes {summary}.")

        if any(item["label"] in {"ship", "harbor", "bridge"} for item in detections):
            reasons.append("Maritime-related detections indicate possible coastal or port infrastructure.")

        if any(item["label"] in {"plane", "helicopter"} for item in detections):
            reasons.append("Aircraft detections indicate an airport, airfield, or military aviation zone.")

        if any(
            item["label"] in {"small vehicle", "large vehicle", "container crane"}
            for item in detections
        ):
            reasons.append("Vehicle and logistics detections indicate transportation or industrial activity.")

        return reasons

    def _render_annotated_image(self, result: Any) -> str | None:
        if result is None:
            return None

        try:
            plotted = result.plot()
            buffer = io.BytesIO()
            plotted_image = Image.fromarray(np.asarray(plotted))
            plotted_image.save(buffer, format="PNG")
            encoded = base64.b64encode(buffer.getvalue()).decode("utf-8")
            return f"data:image/png;base64,{encoded}"
        except Exception:  # pragma: no cover - visualization is non-critical
            return None
