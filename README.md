# Satellite Scene Understanding App

Minimal full-stack app for uploading a satellite image, running YOLOv8 OBB inference, and returning detections plus a natural-language scene summary.

## Structure

```text
.
├── backend
│   ├── app
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── inference.py
│   │   └── main.py
│   └── requirements.txt
├── frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
├── best.pt
└── fixed_data.yaml
```

## Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The backend starts on `http://127.0.0.1:8000`.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend starts on `http://127.0.0.1:5173`.

## Notes

- The API loads `../best.pt` automatically.
- If BLIP is not available locally, the backend falls back to a detection-driven caption so the app still works.
- Update `backend/app/config.py` if you want to change the captioning model or API origin.

