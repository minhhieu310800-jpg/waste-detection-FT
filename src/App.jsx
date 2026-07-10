import { useState, useRef } from "react";

const API_URL = "https://unsightly-lived-polymer.ngrok-free.dev"; // ✏️ đổi thành URL Render

const CLASS_COLORS = {
  "Aluminium foil": "#FF6B6B",
  "Bottle cap": "#4ECDC4",
  "Bottle": "#45B7D1",
  "Broken glass": "#96CEB4",
  "Can": "#FFEAA7",
  "Carton": "#DDA0DD",
  "Cigarette": "#98D8C8",
  "Cup": "#F7DC6F",
  "Lid": "#BB8FCE",
  "Paper": "#85C1E9",
  "Plastic bag - wrapper": "#F0B27A",
  "Plastic container": "#82E0AA",
  "Pop tab": "#F1948A",
  "Straw": "#AED6F1",
  "Styrofoam piece": "#A9DFBF",
};

export default function App() {
  const [video, setVideo]         = useState(null);
  const [preview, setPreview]     = useState(null);
  const [loading, setLoading]     = useState(false);
  const [progress, setProgress]   = useState(0);
  const [outputUrl, setOutputUrl] = useState(null);
  const [error, setError]         = useState(null);
  const [dragOver, setDragOver]   = useState(false);
  const fileRef = useRef();

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("video/")) {
      setError("Chỉ chấp nhận file video (mp4, avi, mov...)");
      return;
    }
    setVideo(file);
    setPreview(URL.createObjectURL(file));
    setOutputUrl(null);
    setError(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!video) return;
    setLoading(true);
    setError(null);
    setOutputUrl(null);

    // Giả lập progress
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 8;
      if (p > 90) p = 90;
      setProgress(Math.round(p));
    }, 500);

    try {
      const formData = new FormData();
      formData.append("file", video);

      const res = await fetch(`${API_URL}/predict/video`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error(`Lỗi server: ${res.status}`);

      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      setOutputUrl(url);
      setProgress(100);
    } catch (err) {
      setError(err.message);
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const reset = () => {
    setVideo(null);
    setPreview(null);
    setOutputUrl(null);
    setError(null);
    setProgress(0);
  };

  return (
    <div style={styles.root}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>♻️</span>
            <span style={styles.logoText}>WasteVision</span>
          </div>
          <p style={styles.tagline}>Nhận diện rác thải thông minh · YOLOv8</p>
        </div>
        <div style={styles.headerBg} />
      </header>

      <main style={styles.main}>
        {/* Hero */}
        <section style={styles.hero}>
          <h1 style={styles.heroTitle}>
            Phát hiện rác thải<br />
            <span style={styles.heroAccent}>tự động & chính xác</span>
          </h1>
          <p style={styles.heroSub}>
            Upload video → AI phân tích → Download kết quả có bounding box
          </p>
        </section>

        {/* Upload Zone */}
        <section style={styles.uploadSection}>
          <div
            style={{ ...styles.dropZone, ...(dragOver ? styles.dropZoneActive : {}) }}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current.click()}
          >
            <input
              ref={fileRef}
              type="file"
              accept="video/*"
              style={{ display: "none" }}
              onChange={(e) => handleFile(e.target.files[0])}
            />
            {!video ? (
              <div style={styles.dropContent}>
                <div style={styles.uploadIcon}>🎬</div>
                <p style={styles.dropText}>Kéo thả video vào đây</p>
                <p style={styles.dropSub}>hoặc click để chọn file</p>
                <p style={styles.dropFormats}>MP4 · AVI · MOV · MKV</p>
              </div>
            ) : (
              <div style={styles.dropContent}>
                <div style={styles.fileIcon}>✅</div>
                <p style={styles.fileName}>{video.name}</p>
                <p style={styles.fileSize}>{(video.size / 1024 / 1024).toFixed(1)} MB</p>
              </div>
            )}
          </div>

          {error && (
            <div style={styles.errorBox}>
              ⚠️ {error}
            </div>
          )}

          <div style={styles.btnRow}>
            {video && !loading && !outputUrl && (
              <button style={styles.btnPrimary} onClick={handleUpload}>
                🚀 Phân tích video
              </button>
            )}
            {video && (
              <button style={styles.btnSecondary} onClick={reset}>
                🔄 Chọn video khác
              </button>
            )}
          </div>

          {/* Progress */}
          {loading && (
            <div style={styles.progressWrap}>
              <div style={styles.progressLabel}>
                <span>Đang xử lý video...</span>
                <span>{progress}%</span>
              </div>
              <div style={styles.progressBar}>
                <div style={{ ...styles.progressFill, width: `${progress}%` }} />
              </div>
              <p style={styles.progressNote}>
                Video đang được phân tích bởi YOLOv8 · Vui lòng đợi
              </p>
            </div>
          )}
        </section>

        {/* Preview + Result */}
        {(preview || outputUrl) && (
          <section style={styles.resultSection}>
            <div style={styles.videoGrid}>
              {preview && (
                <div style={styles.videoCard}>
                  <div style={styles.videoLabel}>
                    <span style={styles.labelDot} />
                    Video gốc
                  </div>
                  <video src={preview} controls style={styles.videoEl} />
                </div>
              )}
              {outputUrl && (
                <div style={styles.videoCard}>
                  <div style={{ ...styles.videoLabel, color: "#00E5A0" }}>
                    <span style={{ ...styles.labelDot, background: "#00E5A0" }} />
                    Kết quả detection
                  </div>
                  <video src={outputUrl} controls autoPlay style={styles.videoEl} />
                  <a href={outputUrl} download="waste_detected.mp4" style={styles.downloadBtn}>
                    ⬇️ Download video
                  </a>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Class Legend */}
        <section style={styles.legendSection}>
          <h2 style={styles.legendTitle}>15 loại rác được nhận diện</h2>
          <div style={styles.legendGrid}>
            {Object.entries(CLASS_COLORS).map(([name, color]) => (
              <div key={name} style={styles.legendItem}>
                <span style={{ ...styles.legendDot, background: color }} />
                <span style={styles.legendName}>{name}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Stats */}
        <section style={styles.statsSection}>
          {[
            { value: "15", label: "Loại rác", icon: "🗂️" },
            { value: "YOLOv8s", label: "Mô hình", icon: "🧠" },
            { value: "6.093", label: "Ảnh train", icon: "🖼️" },
            { value: "43%", label: "mAP50", icon: "📊" },
          ].map(({ value, label, icon }) => (
            <div key={label} style={styles.statCard}>
              <span style={styles.statIcon}>{icon}</span>
              <span style={styles.statValue}>{value}</span>
              <span style={styles.statLabel}>{label}</span>
            </div>
          ))}
        </section>
      </main>

      <footer style={styles.footer}>
        <p>WasteVision · YOLOv8 Waste Detection · Trường Đại học Sài Gòn · 2026</p>
      </footer>
    </div>
  );
}

const styles = {
  root: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0F0C29 0%, #302B63 50%, #24243E 100%)",
    fontFamily: "'Segoe UI', sans-serif",
    color: "#fff",
  },
  header: {
    position: "relative",
    padding: "24px 32px",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
    overflow: "hidden",
  },
  headerInner: { position: "relative", zIndex: 1 },
  headerBg: {
    position: "absolute", inset: 0,
    background: "radial-gradient(ellipse at top left, rgba(0,229,160,0.15) 0%, transparent 60%)",
  },
  logo: { display: "flex", alignItems: "center", gap: 10, marginBottom: 4 },
  logoIcon: { fontSize: 28 },
  logoText: { fontSize: 22, fontWeight: 700, letterSpacing: -0.5 },
  tagline: { fontSize: 13, color: "rgba(255,255,255,0.5)", margin: 0 },

  main: { maxWidth: 900, margin: "0 auto", padding: "40px 24px" },

  hero: { textAlign: "center", marginBottom: 48 },
  heroTitle: { fontSize: 42, fontWeight: 800, lineHeight: 1.2, margin: "0 0 16px" },
  heroAccent: {
    background: "linear-gradient(90deg, #00E5A0, #00B4D8)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  heroSub: { fontSize: 16, color: "rgba(255,255,255,0.6)", margin: 0 },

  uploadSection: { marginBottom: 48 },
  dropZone: {
    border: "2px dashed rgba(255,255,255,0.2)",
    borderRadius: 20,
    padding: "48px 32px",
    textAlign: "center",
    cursor: "pointer",
    transition: "all 0.2s",
    background: "rgba(255,255,255,0.04)",
  },
  dropZoneActive: {
    border: "2px dashed #00E5A0",
    background: "rgba(0,229,160,0.08)",
  },
  dropContent: {},
  uploadIcon: { fontSize: 52, marginBottom: 16 },
  dropText: { fontSize: 18, fontWeight: 600, margin: "0 0 8px" },
  dropSub: { fontSize: 14, color: "rgba(255,255,255,0.5)", margin: "0 0 12px" },
  dropFormats: {
    display: "inline-block",
    fontSize: 12,
    color: "#00E5A0",
    background: "rgba(0,229,160,0.1)",
    padding: "4px 12px",
    borderRadius: 20,
    letterSpacing: 1,
  },
  fileIcon: { fontSize: 40, marginBottom: 12 },
  fileName: { fontSize: 16, fontWeight: 600, margin: "0 0 4px" },
  fileSize: { fontSize: 13, color: "rgba(255,255,255,0.5)", margin: 0 },

  errorBox: {
    marginTop: 16,
    padding: "12px 16px",
    background: "rgba(255,100,100,0.15)",
    border: "1px solid rgba(255,100,100,0.3)",
    borderRadius: 10,
    fontSize: 14,
    color: "#FF6B6B",
  },

  btnRow: { display: "flex", gap: 12, justifyContent: "center", marginTop: 24 },
  btnPrimary: {
    padding: "14px 32px",
    background: "linear-gradient(90deg, #00E5A0, #00B4D8)",
    border: "none",
    borderRadius: 50,
    fontSize: 16,
    fontWeight: 700,
    color: "#0F0C29",
    cursor: "pointer",
    transition: "transform 0.15s",
  },
  btnSecondary: {
    padding: "14px 24px",
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.2)",
    borderRadius: 50,
    fontSize: 15,
    color: "#fff",
    cursor: "pointer",
  },

  progressWrap: { marginTop: 28 },
  progressLabel: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 14,
    marginBottom: 8,
    color: "rgba(255,255,255,0.7)",
  },
  progressBar: {
    height: 8,
    background: "rgba(255,255,255,0.1)",
    borderRadius: 10,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    background: "linear-gradient(90deg, #00E5A0, #00B4D8)",
    borderRadius: 10,
    transition: "width 0.4s ease",
  },
  progressNote: {
    fontSize: 13,
    color: "rgba(255,255,255,0.4)",
    textAlign: "center",
    marginTop: 10,
  },

  resultSection: { marginBottom: 48 },
  videoGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 20,
  },
  videoCard: {
    background: "rgba(255,255,255,0.05)",
    borderRadius: 16,
    overflow: "hidden",
    border: "1px solid rgba(255,255,255,0.1)",
  },
  videoLabel: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "12px 16px",
    fontSize: 13,
    fontWeight: 600,
    color: "rgba(255,255,255,0.7)",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
  },
  labelDot: {
    width: 8, height: 8,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.5)",
    display: "inline-block",
  },
  videoEl: { width: "100%", display: "block", maxHeight: 280, objectFit: "cover" },
  downloadBtn: {
    display: "block",
    textAlign: "center",
    padding: "12px",
    background: "linear-gradient(90deg, #00E5A0, #00B4D8)",
    color: "#0F0C29",
    fontWeight: 700,
    fontSize: 14,
    textDecoration: "none",
  },

  legendSection: {
    marginBottom: 48,
    background: "rgba(255,255,255,0.04)",
    borderRadius: 20,
    padding: 32,
    border: "1px solid rgba(255,255,255,0.08)",
  },
  legendTitle: { fontSize: 18, fontWeight: 700, margin: "0 0 20px", textAlign: "center" },
  legendGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
    gap: 12,
  },
  legendItem: { display: "flex", alignItems: "center", gap: 10 },
  legendDot: { width: 12, height: 12, borderRadius: "50%", flexShrink: 0 },
  legendName: { fontSize: 13, color: "rgba(255,255,255,0.8)" },

  statsSection: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: 16,
    marginBottom: 48,
  },
  statCard: {
    background: "rgba(255,255,255,0.05)",
    borderRadius: 16,
    padding: "24px 16px",
    textAlign: "center",
    border: "1px solid rgba(255,255,255,0.08)",
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  statIcon: { fontSize: 24 },
  statValue: { fontSize: 24, fontWeight: 800, color: "#00E5A0" },
  statLabel: { fontSize: 12, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: 1 },

  footer: {
    textAlign: "center",
    padding: "24px",
    borderTop: "1px solid rgba(255,255,255,0.08)",
    fontSize: 13,
    color: "rgba(255,255,255,0.3)",
  },
};
