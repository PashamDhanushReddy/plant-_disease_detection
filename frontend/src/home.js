import { useState, useEffect, useCallback, useRef } from "react";
import React from "react";
import CircularProgress from "@material-ui/core/CircularProgress";
const axios = require("axios").default;

// --- Inline CSS styles for a premium dark design ---
const styles = {
  root: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0f2027, #203a43, #2c5364)",
    color: "white",
    fontFamily: "'Segoe UI', sans-serif",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "18px 36px",
    background: "rgba(255,255,255,0.07)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid rgba(255,255,255,0.1)",
  },
  headerTitle: {
    fontSize: "22px",
    fontWeight: 700,
    letterSpacing: "0.5px",
    background: "linear-gradient(90deg, #56ccf2, #2f80ed)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  headerBadge: {
    background: "linear-gradient(90deg, #56ccf2, #2f80ed)",
    color: "white",
    padding: "4px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "1px",
  },
  main: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 20px",
  },
  card: {
    width: "100%",
    maxWidth: "520px",
    background: "rgba(255,255,255,0.07)",
    backdropFilter: "blur(20px)",
    borderRadius: "24px",
    border: "1px solid rgba(255,255,255,0.15)",
    boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
    overflow: "hidden",
  },
  cardHeader: {
    padding: "28px 32px 16px",
    textAlign: "center",
  },
  cardIcon: {
    fontSize: "48px",
    marginBottom: "8px",
  },
  cardTitle: {
    fontSize: "26px",
    fontWeight: 700,
    marginBottom: "6px",
  },
  cardSubtitle: {
    fontSize: "14px",
    color: "rgba(255,255,255,0.55)",
    marginTop: 0,
  },
  dropzoneWrapper: {
    padding: "8px 24px 24px",
  },
  previewWrapper: {
    position: "relative",
  },
  previewImg: {
    width: "100%",
    maxHeight: "300px",
    objectFit: "cover",
    display: "block",
  },
  resultOverlay: {
    background: "rgba(15,32,39,0.92)",
    backdropFilter: "blur(10px)",
    padding: "24px 28px",
  },
  resultTitle: {
    fontSize: "11px",
    letterSpacing: "2px",
    textTransform: "uppercase",
    color: "rgba(255,255,255,0.5)",
    marginBottom: "4px",
  },
  resultClass: {
    fontSize: "22px",
    fontWeight: 700,
    color: "#56ccf2",
    marginBottom: "8px",
    wordBreak: "break-word",
  },
  confidenceBar: {
    height: "6px",
    background: "rgba(255,255,255,0.1)",
    borderRadius: "3px",
    overflow: "hidden",
    marginBottom: "16px",
  },
  confidenceFill: (pct) => ({
    height: "100%",
    width: `${pct}%`,
    background: pct > 70 ? "linear-gradient(90deg,#43e97b,#38f9d7)" :
                pct > 40 ? "linear-gradient(90deg,#f7971e,#ffd200)" :
                           "linear-gradient(90deg,#f953c6,#b91d73)",
    borderRadius: "3px",
    transition: "width 0.6s ease",
  }),
  altTitle: {
    fontSize: "11px",
    letterSpacing: "2px",
    textTransform: "uppercase",
    color: "rgba(255,255,255,0.4)",
    marginBottom: "8px",
  },
  altRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "6px 0",
    borderTop: "1px solid rgba(255,255,255,0.07)",
    fontSize: "13px",
    color: "rgba(255,255,255,0.6)",
  },
  loadingWrapper: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "40px",
    gap: "16px",
    color: "rgba(255,255,255,0.7)",
  },
  clearBtn: {
    display: "block",
    width: "100%",
    padding: "16px",
    background: "rgba(255,255,255,0.08)",
    border: "none",
    borderTop: "1px solid rgba(255,255,255,0.1)",
    color: "rgba(255,255,255,0.75)",
    fontSize: "15px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s",
    letterSpacing: "0.5px",
  },
  hint: {
    textAlign: "center",
    fontSize: "12px",
    color: "rgba(255,255,255,0.35)",
    padding: "12px 24px 24px",
  },
};

// Native drag-and-drop upload zone - no library restrictions
const NativeUploadZone = ({ onSelectFile }) => {
  const inputRef = useRef();
  const [dragging, setDragging] = React.useState(false);

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) onSelectFile(files[0]);
  };

  const zoneStyle = {
    border: `2px dashed ${dragging ? 'rgba(86,204,242,1)' : 'rgba(86,204,242,0.4)'}`,
    borderRadius: '16px',
    padding: '40px 20px',
    textAlign: 'center',
    cursor: 'pointer',
    background: dragging ? 'rgba(86,204,242,0.1)' : 'rgba(255,255,255,0.04)',
    transition: 'all 0.2s',
    margin: '0 24px 8px',
  };

  return (
    <div
      style={zoneStyle}
      onClick={() => inputRef.current.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <div style={{ fontSize: '36px', marginBottom: '10px' }}>📂</div>
      <p style={{ color: 'rgba(255,255,255,0.7)', fontFamily: 'Inter,sans-serif', margin: 0, fontSize: '14px' }}>
        Drag &amp; drop a leaf image, or <span style={{ color: '#56ccf2', fontWeight: 600 }}>click to browse</span>
      </p>
      <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px', marginTop: '6px' }}>PNG · JPG · WebP · BMP · any format</p>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => { if (e.target.files && e.target.files[0]) onSelectFile(e.target.files[0]); }}
      />
    </div>
  );
};

export const ImageUpload = () => {
  const [selectedFile, setSelectedFile] = useState();
  const [preview, setPreview] = useState();
  const [data, setData] = useState();
  const [image, setImage] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const sendFile = useCallback(async () => {
    if (!selectedFile) return;
    try {
      let formData = new FormData();
      formData.append("file", selectedFile);
      const apiUrl = process.env.REACT_APP_API_URL || "http://localhost:8001/predict";
      let res = await axios({ method: "post", url: apiUrl, data: formData });
      if (res.status === 200) setData(res.data);
    } catch (e) {
      console.error("Prediction failed:", e);
    }
    setIsLoading(false);
  }, [selectedFile]);

  useEffect(() => {
    if (!selectedFile) { setPreview(undefined); return; }
    const objectUrl = URL.createObjectURL(selectedFile);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  useEffect(() => {
    if (!preview) return;
    setIsLoading(true);
    sendFile();
  }, [preview, sendFile]);

  const onSelectFile = (file) => {
    if (!file) {
      setSelectedFile(undefined); setImage(false); setData(undefined); return;
    }
    setSelectedFile(file); setData(undefined); setImage(true);
  };

  const clearData = () => {
    setData(null); setImage(false); setSelectedFile(null); setPreview(null);
  };

  const topConfidence = data ? parseFloat(data.confidence) * 100 : 0;

  return (
    <div style={styles.root}>
      {/* Header */}
      <header style={styles.header}>
        <span style={styles.headerTitle}>🌿 PlantGuard AI</span>
        <span style={styles.headerBadge}>38 CLASSES</span>
      </header>

      {/* Main */}
      <main style={styles.main}>
        <div style={styles.card}>
          {/* Card Header (shown when no image) */}
          {!image && (
            <div style={styles.cardHeader}>
              <div style={styles.cardIcon}>🔬</div>
              <h2 style={styles.cardTitle}>Plant Disease Detector</h2>
              <p style={styles.cardSubtitle}>Upload a leaf image to detect diseases instantly using AI</p>
            </div>
          )}

          {/* Native Upload Zone */}
          {!image && (
            <>
              <NativeUploadZone onSelectFile={onSelectFile} />
              <p style={styles.hint}>Supported plants: Apple · Tomato · Potato · Corn · Grape · Peach · and 8 more</p>
            </>
          )}

          {/* Preview + Results */}
          {image && (
            <div style={styles.previewWrapper}>
              {preview && <img src={preview} alt="Leaf preview" style={styles.previewImg} />}

              {isLoading && (
                <div style={styles.loadingWrapper}>
                  <CircularProgress style={{ color: "#56ccf2" }} />
                  <span>Analyzing with AI...</span>
                </div>
              )}

              {data && !isLoading && (
                <div style={styles.resultOverlay}>
                  <p style={styles.resultTitle}>Top Prediction</p>
                  <p style={styles.resultClass}>{data.class}</p>
                  <div style={styles.confidenceBar}>
                    <div style={styles.confidenceFill(topConfidence)} />
                  </div>
                  <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.55)", marginBottom: "16px" }}>
                    Confidence: <strong style={{ color: "white" }}>{topConfidence.toFixed(1)}%</strong>
                  </p>

                  {data.top3 && data.top3.length > 1 && (
                    <>
                      <p style={styles.altTitle}>Alternatives</p>
                      {data.top3.slice(1).map((item, idx) => (
                        <div key={idx} style={styles.altRow}>
                          <span>{item.class}</span>
                          <span>{(parseFloat(item.confidence) * 100).toFixed(1)}%</span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}

              <button
                style={styles.clearBtn}
                onMouseOver={e => e.currentTarget.style.background = "rgba(255,255,255,0.14)"}
                onMouseOut={e => e.currentTarget.style.background = "rgba(255,255,255,0.08)"}
                onClick={clearData}
              >
                ✕ &nbsp; Clear &amp; Try Another Image
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
