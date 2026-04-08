import { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:7000";

function OrbitIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3c2.1 0 4.15.62 5.89 1.78M21 12c0 2.1-.62 4.15-1.78 5.89M12 21a9.94 9.94 0 0 1-5.89-1.78M3 12c0-2.1.62-4.15 1.78-5.89"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <ellipse
        cx="12"
        cy="12"
        rx="8.5"
        ry="3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 16V6m0 0-3.5 3.5M12 6l3.5 3.5M5 17.5v.5A2 2 0 0 0 7 20h10a2 2 0 0 0 2-2v-.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CaptionIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v5A2.5 2.5 0 0 1 16.5 14H10l-4 4v-4.25A2.5 2.5 0 0 1 5 11.5z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 8.25h7m-7 2.75h4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DetectionIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4.5 9V5.75A1.25 1.25 0 0 1 5.75 4.5H9M15 4.5h3.25A1.25 1.25 0 0 1 19.5 5.75V9M19.5 15v3.25a1.25 1.25 0 0 1-1.25 1.25H15M9 19.5H5.75A1.25 1.25 0 0 1 4.5 18.25V15"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M9.5 9.5h5v5h-5z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function InsightIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 3.75a6.25 6.25 0 0 1 3.9 11.13c-.9.73-1.4 1.45-1.56 2.12H9.66c-.16-.67-.66-1.39-1.56-2.12A6.25 6.25 0 0 1 12 3.75Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 19h5m-4 2h3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M5.75 4.5h12.5A1.75 1.75 0 0 1 20 6.25v11.5A1.75 1.75 0 0 1 18.25 19.5H5.75A1.75 1.75 0 0 1 4 17.75V6.25A1.75 1.75 0 0 1 5.75 4.5Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="m7.5 15.5 3-3 2.5 2 3.5-4 2 2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="9" r="1.2" fill="currentColor" />
    </svg>
  );
}

function App() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];
    setResult(null);
    setError("");

    if (!selectedFile) {
      setFile(null);
      setPreviewUrl("");
      return;
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!file) {
      setError("Please choose a satellite image first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Prediction failed.");
      }

      setResult(data);
    } catch (requestError) {
      setError(requestError.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="shell">
      <div className="ambient ambientOne" />
      <div className="ambient ambientTwo" />
      <div className="gridGlow" />

      <section className="panel hero">
        <div className="heroBadge">
          <span className="iconWrap">
            <OrbitIcon />
          </span>
          <p className="eyebrow">Satellite Scene Understanding</p>
        </div>
        <h1 className="heroTitle">
          <span className="titleLine">Upload Satellite Aerial Image</span>
          <span className="titleLine accent">Get Detections and Captions</span>
        </h1>
        <div className="heroStats">
          <div className="miniStat">
            <span className="iconWrap small">
              <DetectionIcon />
            </span>
            <div>
              <strong>{result ? result.detections.length : "--"}</strong>
              <span>Detected Objects</span>
            </div>
          </div>
          <div className="miniStat">
            <span className="iconWrap small">
              <CaptionIcon />
            </span>
            <div>
              <strong>{result?.blip_enabled ? "BLIP" : "Rule-Based"}</strong>
              <span>Caption Engine</span>
            </div>
          </div>
        </div>
      </section>

      <section className="workspace">
        <form className="panel uploader" onSubmit={handleSubmit}>
          <label className="uploadBox">
            <span className="uploadIcon">
              <UploadIcon />
            </span>
            <input type="file" accept="image/*" onChange={handleFileChange} />
            <span>{file ? file.name : "Choose a satellite image"}</span>
            <small>PNG, JPG, TIFF and similar image formats are supported.</small>
          </label>

          <button className="primaryButton" type="submit" disabled={loading}>
            {loading ? "Analyzing..." : "Run Prediction"}
          </button>

          {error && <p className="errorText">{error}</p>}
        </form>

        <section className="panel previewPanel">
          <div className="sectionHeader">
            <div className="headingWithIcon">
              <span className="iconWrap small">
                <ImageIcon />
              </span>
              <h2>Preview</h2>
            </div>
            <span>{file ? "Ready" : "Waiting for image"}</span>
          </div>

          {previewUrl ? (
            <img className="previewImage" src={previewUrl} alt="Uploaded preview" />
          ) : (
            <div className="emptyState">Your uploaded image will appear here.</div>
          )}
        </section>
      </section>

      <section className="resultsGrid">
        <article className="panel resultCard">
          <div className="sectionHeader">
            <div className="headingWithIcon">
              <span className="iconWrap small">
                <CaptionIcon />
              </span>
              <h2>Caption</h2>
            </div>
            <span>{result?.blip_enabled ? "BLIP" : "Fallback"}</span>
          </div>
          <p className="resultText">
            {result?.caption || "The generated caption will appear here after prediction."}
          </p>
        </article>

        <article className="panel resultCard">
          <div className="sectionHeader">
            <div className="headingWithIcon">
              <span className="iconWrap small">
                <InsightIcon />
              </span>
              <h2>Reasoning</h2>
            </div>
            <span>{result ? `${result.reasoning.length} insights` : "No output"}</span>
          </div>

          {result?.reasoning?.length ? (
            <ul className="reasonList">
              {result.reasoning.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="resultText">Reasoning from the backend will appear here.</p>
          )}
        </article>
      </section>

      <section className="resultsGrid">
        {/* <article className="panel resultCard">
          <div className="sectionHeader">
            <div className="headingWithIcon">
              <span className="iconWrap small">
                <DetectionIcon />
              </span>
              <h2>Detections</h2>
            </div>
            <span>{result ? `${result.detections.length} objects` : "No output"}</span>
          </div>

          {result?.detections?.length ? (
            <div className="detectionList">
              {result.detections.map((detection) => (
                <div className="detectionItem" key={detection.id}>
                  <span className="detectionPulse" />
                  <strong>{detection.label}</strong>
                </div>
              ))}
            </div>
          ) : (
            <p className="resultText">Detected objects will be listed here after inference.</p>
          )}
        </article> */}

        <article className="panel resultCard">
          <div className="sectionHeader">
            <div className="headingWithIcon">
              <span className="iconWrap small">
                <OrbitIcon />
              </span>
              <h2>Annotated Output</h2>
            </div>
            <span>{result?.annotated_image ? "Available" : "Pending"}</span>
          </div>

          {result?.annotated_image ? (
            <img
              className="previewImage"
              src={result.annotated_image}
              alt="Annotated detection output"
            />
          ) : (
            <p className="resultText">
              The backend can also return a plotted prediction image when available.
            </p>
          )}
        </article>
      </section>
    </main>
  );
}

export default App;
