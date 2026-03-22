import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { LineChart, Line } from "recharts";
import { useTranslation } from "react-i18next"; // ✅ Imported i18n translation hook

/**
 * Dashboard Component
 * Handles: File Upload, AI Analysis, Health History, and Side-by-Side Comparison
 */
function Dashboard() {
  const { t, i18n } = useTranslation(); // ✅ Initialize translation hook

  const [fileUploaded, setFileUploaded] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [biomarkers, setBiomarkers] = useState([]);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [showLang, setShowLang] = useState(false);
  const [graphData, setGraphData] = useState({});
  const [healthScore, setHealthScore] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [dietTips, setDietTips] = useState([]);
  const [previousReports, setPreviousReports] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);

  // States for Comparison Mode (Full Screen Centered Modal)
  const [isComparingMode, setIsComparingMode] = useState(false);
  const [selectedCompareReport, setSelectedCompareReport] = useState(null);

  const navigate = useNavigate();
  const username = localStorage.getItem("username");

  // ✅ Initial Page Styling & Background
  useEffect(() => {
    document.body.style.backgroundImage = "url('/assets/medical-bg.jpg')";
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
    document.body.style.backgroundRepeat = "no-repeat";
    document.body.style.backgroundAttachment = "fixed";
    document.body.style.fontFamily = "'Poppins', sans-serif";
    return () => { document.body.style.background = ""; };
  }, []);

  // ✅ Fetch User Report History
  useEffect(() => {
    if (username) fetchPreviousReports();
  }, [username, healthScore, biomarkers]);

  const fetchPreviousReports = async () => {
    try {
      const res = await fetch(`http://localhost:5000/user-reports/${username}`);
      const data = await res.json();
      let reports = data.reports || [];

      // ✅ Filter out WBC from past reports
      reports = reports.map(rep => ({
        ...rep,
        biomarkers: (rep.biomarkers || []).filter(
          (b) => !b.name?.toLowerCase().includes("wbc") && !b.name?.toLowerCase().includes("white blood")
        )
      }));

      // ✅ FIXED LOGIC: 
      // If we have an active report displayed, we only show OTHER reports in the history.
      // We compare the stringified biomarkers to identify the "current" one.
      if (fileUploaded && biomarkers.length > 0) {
        const currentDataStr = JSON.stringify(biomarkers);
        reports = reports.filter(rep =>
          JSON.stringify(rep.biomarkers) !== currentDataStr
        );
      }

      setPreviousReports(reports);
    } catch (err) {
      console.error("Error fetching previous reports:", err);
    }
  };

  // ✅ File Upload & AI Analysis Handler
  const handleUpload = async (e) => {
    if (!e.target.files[0]) return;
    const file = e.target.files[0];

    setFileUploaded(false);
    setProcessing(true);
    setSelectedMarker(null);
    setBiomarkers([]);
    setGraphData({});
    setHealthScore(null);
    setAlerts([]);
    setDietTips([]);

    const formData = new FormData();
    formData.append("report", file);
    formData.append("username", localStorage.getItem("username"));
    formData.append("language", i18n.language); // Optional: Send language to backend if AI translates

    try {
      const response = await fetch("http://localhost:5000/analyze-report", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to analyze report");

      const data = await response.json();

      // ✅ Filter out WBC from current uploaded report
      let fetchedBiomarkers = Array.isArray(data.biomarkers) ? data.biomarkers : [];
      fetchedBiomarkers = fetchedBiomarkers.filter(
        (b) => !b.name?.toLowerCase().includes("wbc") && !b.name?.toLowerCase().includes("white blood")
      );

      setBiomarkers(fetchedBiomarkers);
      setGraphData(data.graphData ?? {});
      setHealthScore(data.healthScore ?? 0);
      setAlerts(Array.isArray(data.alerts) ? data.alerts : []);
      setDietTips(Array.isArray(data.diet) ? data.diet : []);

      setFileUploaded(true);
      // fetchPreviousReports is called automatically by the useEffect dependency on biomarkers/healthScore

    } catch (err) {
      console.error("Error analyzing report:", err);
      alert(t("upload_failed", "Failed to analyze the report. Please try again."));
    } finally {
      setProcessing(false);
    }
  };

  const getStatusColor = (status) => {
    if (status === "High") return "bg-danger text-white";
    if (status === "Medium" || status === "Low") return "bg-warning text-dark";
    return "bg-success text-white";
  };

  const handleDownloadReport = async () => {
    try {
      const input = document.querySelector(".comparison-modal-content");

      if (!input) {
        alert("Comparison modal not found!");
        return;
      }

      // Hide the download button temporarily
      const btn = input.querySelector(".no-print");
      if (btn) btn.style.display = "none";

      // Store original overflow to restore later
      const originalOverflow = input.style.overflow;
      input.style.overflow = "visible";

      // Wait to ensure all charts render
      await new Promise(resolve => setTimeout(resolve, 600));

      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = 210; // A4 width
      const pdfHeight = 297; // A4 height

      // Capture the header & AI insights first
      const headerSection = input.querySelector(".d-flex.justify-content-between");
      if (headerSection) {
        const canvasHeader = await html2canvas(headerSection, { scale: 2, useCORS: true });
        const imgDataHeader = canvasHeader.toDataURL("image/png");
        const headerHeight = (canvasHeader.height * pdfWidth) / canvasHeader.width;
        pdf.addImage(imgDataHeader, "PNG", 0, 0, pdfWidth, headerHeight);
      }

      // Loop through each biomarker and capture individually
      const biomarkerCards = input.querySelectorAll(".col-lg-7 > .card");
      let currentPageHeight = 0;

      for (let i = 0; i < biomarkerCards.length; i++) {
        const card = biomarkerCards[i];
        const canvas = await html2canvas(card, { scale: 2, useCORS: true });
        const imgData = canvas.toDataURL("image/png");
        const cardHeight = (canvas.height * pdfWidth) / canvas.width;

        if (currentPageHeight + cardHeight > pdfHeight) {
          pdf.addPage();
          currentPageHeight = 0;
        }

        pdf.addImage(imgData, "PNG", 0, currentPageHeight, pdfWidth, cardHeight);
        currentPageHeight += cardHeight + 5; // small spacing
      }

      // Capture AI Insights section
      const aiInsights = input.querySelector(".col-lg-5 > .card");
      if (aiInsights) {
        const canvasAI = await html2canvas(aiInsights, { scale: 2, useCORS: true });
        const imgDataAI = canvasAI.toDataURL("image/png");
        if (currentPageHeight + (canvasAI.height * pdfWidth) / canvasAI.width > pdfHeight) {
          pdf.addPage();
        }
        const aiHeight = (canvasAI.height * pdfWidth) / canvasAI.width;
        pdf.addImage(imgDataAI, "PNG", 0, 0, pdfWidth, aiHeight);
      }

      // Restore button and overflow
      if (btn) btn.style.display = "block";
      input.style.overflow = originalOverflow;

      pdf.save("Compared_Report.pdf");
    } catch (err) {
      console.error("PDF generation error:", err);
      alert(t("pdf_failed", "Failed to generate PDF. Make sure the comparison modal is fully open."));
    }
  };

  // ✅ New global utility to accurately extract ONLY the first valid number
  const safeExtractNumber = (val) => {
    if (!val) return 0;
    // Remove commas, then match the first number with optional decimal
    const match = String(val).replace(/,/g, "").match(/-?\d+(\.\d+)?/);
    return match ? parseFloat(match[0]) : 0;
  };

  // ✅ Language Switch Handler
  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    setShowLang(false);
    setMenuOpen(false);
  };

  return (
    <div className="dashboard-wrapper" style={{ minHeight: "100vh", width: "100%", position: "relative", overflowX: "hidden" }}>

      {/* --- PRINT STYLES FIXED --- */}
      <style>
        {`
          @media print {
            body { background: none !important; }
            .no-print { display: none !important; }
            .dashboard-wrapper { padding: 0 !important; margin: 0 !important; }
            .comparison-modal-content { 
              position: static !important; 
              display: block !important; 
              visibility: visible !important; 
              width: 100% !important; 
              height: auto !important; 
              box-shadow: none !important; 
              padding: 0 !important;
            }
            .comparison-modal-content * { visibility: visible !important; }
            .card { break-inside: avoid; border: 1px solid #eee !important; }
          }
        `}
      </style>

      {/* --- FLOATING MENU ICON --- */}
      <div className="no-print" style={{ position: "fixed", top: 20, left: 10, zIndex: 9999 }}>
        <img
          src="/assets/menuicon.png"
          alt="menu"
          style={{ width: "30px", cursor: "pointer" }}
          onClick={() => setMenuOpen(!menuOpen)}
        />
        {menuOpen && (
          <div style={{
            position: "absolute", top: "40px", left: "0", background: "#fff",
            borderRadius: "10px", boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
            padding: "10px", minWidth: "120px"
          }}>
            <div style={{ padding: "8px", cursor: "pointer", fontWeight: "500" }} onClick={() => window.location.reload()}>{t("home", "Home")}</div>
            <div style={{ padding: "8px", cursor: "pointer", position: "relative" }}>
              <div onClick={() => setShowLang(prev => !prev)}>{t("language", "Language")}</div>
              {showLang && (
                <div style={{
                  position: "absolute", top: "35px", left: "0", background: "#fff",
                  borderRadius: "8px", boxShadow: "0 4px 10px rgba(0,0,0,0.2)", minWidth: "120px", zIndex: 999
                }}>
                  {/* ✅ Replaced with active changeLanguage function */}
                  <div style={{ padding: "8px", cursor: "pointer", fontWeight: i18n.language === 'en' ? "bold" : "normal" }} onClick={() => changeLanguage('en')}>English</div>
                  <div style={{ padding: "8px", cursor: "pointer", fontWeight: i18n.language === 'hi' ? "bold" : "normal" }} onClick={() => changeLanguage('hi')}>हिन्दी (Hindi)</div>
                  <div style={{ padding: "8px", cursor: "pointer", fontWeight: i18n.language === 'or' ? "bold" : "normal" }} onClick={() => changeLanguage('or')}>ଓଡ଼ିଆ (Odia)</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* --- FLOATING PROFILE SECTION --- */}
      <div className="no-print" style={{ position: "fixed", top: 20, right: 10, zIndex: 9999, display: "flex", gap: "12px", alignItems: "center" }}>
        <div style={{ position: "relative" }}>
          <motion.img
            src="/assets/profile-icon.png"
            alt="Profile"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            style={{ width: "35px", height: "35px", borderRadius: "50%", cursor: "pointer" }}
            onClick={() => setShowProfileMenu(!showProfileMenu)}
          />
          {showProfileMenu && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                position: "absolute", top: "45px", right: 0, backgroundColor: "#0f69ff",
                borderRadius: "12px", boxShadow: "0 5px 15px rgba(0,0,0,0.2)", padding: "5px 0", width: "140px", zIndex: 20
              }}
            >
              {username ? (
                <>
                  <div style={{ padding: "10px 15px", color: "#fff", fontWeight: "600", textAlign: "center", borderBottom: "1px solid rgba(255,255,255,0.2)" }}>
                    {t("hello", "Hello")}, {username}
                  </div>
                  <div
                    style={{ padding: "10px 15px", cursor: "pointer", color: "#fff", fontWeight: "600", textAlign: "center", borderRadius: "8px" }}
                    onClick={() => { localStorage.removeItem("username"); window.location.reload(); }}
                  >
                    {t("logout", "Logout")}
                  </div>
                </>
              ) : (
                <>
                  <div
                    style={{ padding: "10px 15px", cursor: "pointer", color: "#fff", fontWeight: "600", textAlign: "center", borderBottom: "1px solid rgba(255,255,255,0.2)" }}
                    onClick={() => navigate("/login-signup")}
                  >
                    {t("login", "Login")}
                  </div>
                  <div
                    style={{ padding: "10px 15px", cursor: "pointer", color: "#fff", fontWeight: "600", textAlign: "center" }}
                    onClick={() => navigate("/login-signup")}
                  >
                    {t("signup", "Signup")}
                  </div>
                </>
              )}
            </motion.div>
          )}
        </div>
      </div>

      <div className="dashboard-content no-print" style={{ padding: "50px", textAlign: "center" }}>

        <motion.div
          initial={{ scale: 0, rotate: 0 }}
          animate={{ scale: 1, rotate: 360 }}
          transition={{ duration: 1.2, type: "spring", stiffness: 100 }}
          style={{ display: "inline-block", borderRadius: "50%", padding: "5px", background: "rgba(15,105,255,0.3)" }}
        >
          <img src="/assets/logo.png" alt="logo" style={{ width: "120px", height: "120px", borderRadius: "50%", objectFit: "cover" }} />
        </motion.div>

        <motion.h1 className="fw-bold display-4" style={{ marginTop: "20px", color: "#0f69ff" }}>{t("medtrend_ai", "MedTrend AI")}</motion.h1>
        <p style={{ color: "#000", fontSize: "18px", marginBottom: "40px" }}>{t("ai_subtitle", "AI Powered Health Intelligence")}</p>

        {!fileUploaded && !processing && (
          <motion.div
            className="upload-card shadow-lg"
            style={{
              width: "80%", margin: "0 auto", padding: "60px", borderRadius: "30px", cursor: "pointer",
              backdropFilter: "blur(12px)", backgroundColor: "rgba(15,105,255,0.3)"
            }}
            whileHover={{ scale: 1.02 }}
            onClick={() => document.getElementById("hiddenFileInput").click()}
          >
            <img src="/assets/drag-icon.png" alt="drag" style={{ width: "120px", height: "120px", marginBottom: "15px", borderRadius: "50%" }} />
            <h4 style={{ color: "#fff", fontWeight: "600" }}>{t("drag_drop", "Drag & Drop Your Medical Report")}</h4>
            <input type="file" id="hiddenFileInput" accept=".pdf,.jpg,.jpeg,.png" onChange={handleUpload} style={{ display: "none" }} />
          </motion.div>
        )}

        {/* --- PREVIOUS REPORTS HISTORY SECTION --- */}
        {fileUploaded && previousReports.length > 0 && !isComparingMode && (
          <div style={{ marginTop: "40px", textAlign: "left", width: "90%", margin: "40px auto" }}>
            <h4 style={{ fontWeight: "bold", color: "#0f69ff", marginBottom: "20px" }}>📜 {t("prev_history", "Previous Reports History")}</h4>
            <div style={{ display: "flex", gap: "20px", overflowX: "auto", paddingBottom: "15px" }}>
              {previousReports.map((report, idx) => (
                <motion.div
                  key={idx}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => { setSelectedCompareReport(report); setIsComparingMode(true); }}
                  style={{
                    minWidth: "220px", padding: "20px", background: "rgba(255,255,255,0.9)",
                    borderRadius: "15px", borderLeft: "6px solid #0f69ff", cursor: "pointer",
                    boxShadow: "0 4px 6px rgba(0,0,0,0.05)"
                  }}
                >
                  <p style={{ margin: 0, fontWeight: "700" }}>{t("report", "Report")} #{idx + 1}</p>
                  <small className="text-muted">{report.date || t("past_analysis", "Past Analysis")}</small>
                  <div style={{ color: "#0f69ff", fontSize: "13px", marginTop: "10px", fontWeight: "600" }}>{t("compare_now", "Compare Now →")}</div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {fileUploaded && !isComparingMode && (
          <>
            <motion.div className="card p-4 shadow-sm mb-4" style={{ backgroundColor: "rgba(255,255,255,0.85)" }}>
              <h5 className="text-muted">{t("health_risk_score", "Health Risk Score")}</h5>
              <h1 className="display-4 fw-bold text-danger">{healthScore}%</h1>
              {dietTips.length > 0 && (
                <div style={{ marginTop: "20px", textAlign: "left" }}>
                  <h6>🥗 {t("diet_recommendations", "Personalized Diet Recommendations:")}</h6>
                  <ul>{dietTips.map((tip, idx) => (<li key={idx}>{tip}</li>))}</ul>
                </div>
              )}
            </motion.div>

            <div className="row g-4 mt-5 justify-content-center">
              {[
                { title: t("doctor_booking", "Doctor Booking"), link: "/doctor-booking" },
                { title: t("emergency_services", "Emergency Services"), link: "/emergency" },
                { title: t("hospital_finder", "Hospital Finder"), link: "/hospital-finder" }
              ].map((card, idx) => (
                <div key={idx} className="col-md-4">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="card shadow"
                    style={{
                      cursor: "pointer", borderRadius: "25px", backgroundColor: "rgba(200,200,200,0.3)",
                      backdropFilter: "blur(10px)", padding: "60px 20px"
                    }}
                    onClick={() => navigate(card.link)}
                  >
                    <h3 style={{ fontWeight: "700" }}>{card.title}</h3>
                  </motion.div>
                </div>
              ))}
            </div>

            {/* --- DASHBOARD CLICK-TO-VIEW GRAPH --- */}
            {selectedMarker && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="card p-4 mt-4 shadow-sm"
                style={{ borderRadius: "25px" }}
              >
                <h5 className="fw-bold">{t("trend_analysis", "Trend Analysis:")} {selectedMarker}</h5>

                {(() => {
                  const curr = biomarkers.find(
                    b => b.name?.toLowerCase() === selectedMarker?.toLowerCase()
                  );

                  // ✅ Safely extract number value
                  const currentVal = safeExtractNumber(curr?.value);

                  // ✅ Stable simulated past + prediction
                  const pastVal = currentVal > 0 ? currentVal * 0.85 : 0;
                  const predictedVal = currentVal > 0 ? currentVal * 1.1 : 0;

                  // ✅ % calculations
                  const changePercent =
                    pastVal !== 0
                      ? (((currentVal - pastVal) / pastVal) * 100).toFixed(1)
                      : 0;

                  const futurePercent =
                    currentVal !== 0
                      ? (((predictedVal - currentVal) / currentVal) * 100).toFixed(1)
                      : 0;

                  const isIncrease = currentVal > pastVal;
                  const isFutureIncrease = predictedVal > currentVal;

                  // ✅ Zigzag data
                  const ogiveData = [
                    { point: 10, val: pastVal },
                    { point: 20, val: pastVal * 1.2 },
                    { point: 30, val: currentVal },
                    { point: 45, val: currentVal * 0.9 },
                    { point: 60, val: predictedVal }
                  ];

                  return (
                    <>
                      {/* ✅ VALUES + % */}
                      <div style={{ marginBottom: "10px" }}>
                        <span style={{ fontSize: "14px" }}>
                          {t("past", "Past:")} <b>{pastVal.toFixed(1)}</b> → {t("now", "Now:")} <b>{currentVal}</b>
                        </span>

                        <div
                          style={{
                            fontSize: "13px",
                            fontWeight: "600",
                            color: isIncrease ? "#dc3545" : "#198754"
                          }}
                        >
                          {isIncrease ? t("increase", "↑ Increase") : t("decrease", "↓ Decrease")} ({changePercent}%)
                        </div>

                        <div
                          style={{
                            fontSize: "13px",
                            fontWeight: "600",
                            color: isFutureIncrease ? "#dc3545" : "#198754"
                          }}
                        >
                          {t("future_prediction", "Future Prediction:")} {isFutureIncrease ? "↑" : "↓"} {futurePercent}%
                        </div>
                      </div>

                      {/* ✅ GRAPH */}
                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={ogiveData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="point" />
                          <YAxis />
                          <Tooltip />

                          <Line
                            type="linear"
                            dataKey="val"
                            stroke={
                              curr?.status === "High"
                                ? "#dc3545"
                                : curr?.status === "Medium"
                                  ? "#ffc107"
                                  : "#198754"
                            }
                            strokeWidth={3}
                            dot={{ r: 6 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </>
                  );
                })()}

                <button
                  className="btn btn-sm btn-outline-secondary mt-2"
                  onClick={() => setSelectedMarker(null)}
                >
                  {t("close_graph", "Close Graph")}
                </button>
              </motion.div>
            )}

            <div className="row g-4 mb-5 mt-4 justify-content-center">
              {biomarkers.map((item, index) => (
                <div key={index} className="col-md-3">
                  <motion.div
                    whileHover={{ scale: 1.08 }}
                    className="card p-4 shadow-sm"
                    style={{
                      cursor: "pointer", borderRadius: "20px",
                      background: item.status === "High" ? "#ffdad6" : item.status === "Medium" || item.status === "Low" ? "#fff9e6" : "#e6ffed",
                      border: selectedMarker === item.name ? "2px solid #0f69ff" : "none"
                    }}
                    onClick={() => setSelectedMarker(item.name)}
                  >
                    <h5 style={{ fontWeight: "600" }}>{item.name}</h5>
                    <h4 className="fw-bold">{safeExtractNumber(item.value)}</h4>
                    <span className={`badge ${getStatusColor(item.status)}`}>{item.status}</span>
                  </motion.div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* --- FULLSCREEN COMPARISON MODAL --- */}
        <AnimatePresence>
          {isComparingMode && selectedCompareReport && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="comparison-modal-content"
              style={{
                position: "fixed", top: "5%", left: "5%", width: "90%", height: "90%",
                backgroundColor: "#fff", zIndex: 10000, borderRadius: "30px",
                boxShadow: "0 25px 60px rgba(0,0,0,0.4)", padding: "40px", overflowY: "auto", textAlign: "left"
              }}
            >
              <div className="no-print">
                <button
                  onClick={() => setIsComparingMode(false)}
                  style={{
                    position: "absolute", top: "25px", right: "25px", border: "none",
                    background: "#dc3545", color: "#fff", borderRadius: "50%",
                    width: "45px", height: "45px", cursor: "pointer", fontWeight: "bold"
                  }}
                >✕</button>
              </div>

              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <h2 className="fw-bold" style={{ color: "#0f69ff" }}>{t("health_comparison", "Health Comparison Analysis")}</h2>
                  <p className="text-muted">{t("current_vs", "Current Report vs.")} {selectedCompareReport.date || t("past_report", "Past Report")}</p>
                </div>
                <button
                  className="btn btn-lg no-print"
                  onClick={handleDownloadReport}
                  style={{ backgroundColor: "#28a745", color: "#fff", borderRadius: "12px", fontWeight: "bold", padding: "12px 25px", boxShadow: "0 4px 10px rgba(40,167,69,0.3)" }}
                >
                  {t("download_pdf", "📥 Download PDF Report")}
                </button>
              </div>
              <hr />

              <div className="row g-4 mt-2">

                {/* LEFT SIDE */}
                <div className="col-lg-7">
                  <h5 className="fw-bold mb-4">{t("param_comparison", "📊 Parameter Comparison (Ogive Logic)")}</h5>

                  {biomarkers.map((curr, i) => {
                    const normalize = (str) =>
                      str?.toLowerCase().replace(/[^a-z]/g, "");

                    // ✅ Using the shared extraction function
                    const currentVal = safeExtractNumber(curr.value);

                    const prev = (selectedCompareReport?.biomarkers || []).find(
                      b => normalize(b.name) === normalize(curr.name)
                    );

                    // ✅ PAST VALUE
                    const pastVal =
                      prev && prev.value !== undefined
                        ? safeExtractNumber(prev.value)
                        : 0;

                    const trendDiff = currentVal - pastVal;

                    const predictedVal =
                      pastVal === 0
                        ? currentVal * 1.1
                        : currentVal + (trendDiff * 0.5);

                    const changePercent =
                      pastVal !== 0
                        ? (((currentVal - pastVal) / pastVal) * 100).toFixed(1)
                        : 0;

                    const futurePercent =
                      currentVal !== 0
                        ? (((predictedVal - currentVal) / currentVal) * 100).toFixed(1)
                        : 0;

                    const isIncrease = currentVal > pastVal;
                    const isFutureIncrease = predictedVal > currentVal;

                    // ✅ MAIN ZIGZAG GRAPH
                    const ogiveData = [
                      { point: 10, val: pastVal },
                      { point: 20, val: pastVal * 1.2 },
                      { point: 30, val: currentVal },
                      { point: 45, val: currentVal * 0.9 },
                      { point: 60, val: predictedVal }
                    ];

                    return (
                      <div
                        key={i}
                        className="card p-3 mb-4 shadow-sm border-0"
                        style={{ background: "#f8f9fa", borderRadius: "20px" }}
                      >

                        {/* 🔹 HEADER */}
                        <div className="d-flex justify-content-between align-items-center">
                          <h6 className="fw-bold m-0">{curr.name}</h6>

                          <div>
                            <span className="me-3 text-muted" style={{ fontSize: "13px" }}>
                              {t("past", "Past:")} <b>{pastVal}</b> → {t("now", "Now:")} <b>{currentVal}</b>
                            </span>

                            <div
                              style={{
                                fontSize: "13px",
                                fontWeight: "600",
                                color: isIncrease ? "#dc3545" : "#198754"
                              }}
                            >
                              {isIncrease ? t("increase", "↑ Increase") : t("decrease", "↓ Decrease")} ({changePercent}%)
                            </div>

                            <div
                              style={{
                                fontSize: "13px",
                                fontWeight: "600",
                                color: isFutureIncrease ? "#dc3545" : "#198754"
                              }}
                            >
                              {t("future", "Future:")} {isFutureIncrease ? "↑" : "↓"} {futurePercent}%
                            </div>

                            <span className={`badge ${getStatusColor(curr.status)}`}>
                              {curr.status}
                            </span>
                          </div>
                        </div>

                        {/* 🔹 MAIN GRAPH */}
                        <div className="mt-3">
                          <ResponsiveContainer width="100%" height={150}>
                            <LineChart data={ogiveData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="point" />
                              <YAxis />
                              <Tooltip />
                              <Line
                                type="linear"
                                dataKey="val"
                                stroke={
                                  curr.status === "High"
                                    ? "#dc3545"
                                    : curr.status === "Medium"
                                      ? "#ffc107"
                                      : "#198754"
                                }
                                strokeWidth={3}
                                dot={{ r: 5 }}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>

                        {/* 🔹 AI FEEDBACK */}
                        <div
                          style={{
                            marginTop: "10px",
                            padding: "10px 15px",
                            borderRadius: "10px",
                            background:
                              curr.status === "High"
                                ? "#ffe5e5"
                                : curr.status === "Medium"
                                  ? "#fff8e1"
                                  : "#e6ffed",
                            fontSize: "13px"
                          }}
                        >
                          <b>{t("ai_feedback", "AI Feedback:")}</b>{" "}
                          {curr.status === "High" &&
                            t("feedback_high", "⚠️ Levels are above normal. Immediate action needed.")}
                          {curr.status === "Medium" &&
                            t("feedback_medium", "⚡ Slight imbalance. Monitor regularly.")}
                          {curr.status === "Low" &&
                            t("feedback_low", "✅ Healthy range. Keep it up.")}
                        </div>

                        {/* 🔥 REAL-TIME COMPARISON GRAPH */}
                        <div className="mt-3">
                          <small
                            className="fw-bold d-block text-center mb-2"
                            style={{ color: "#0f69ff" }}
                          >
                            {t("real_time_comp", "Real-Time Comparison (Past vs Current) |")} {" "}
                            <span
                              style={{
                                color: isIncrease ? "#dc3545" : "#198754",
                                marginLeft: "5px"
                              }}
                            >
                              {isIncrease ? "↑" : "↓"} {changePercent}%
                            </span>
                          </small>

                          <ResponsiveContainer width="100%" height={180}>
                            <LineChart
                              data={[
                                { point: 10, past: pastVal, current: null },
                                { point: 30, past: pastVal * 1.1, current: currentVal * 0.9 },
                                { point: 50, past: null, current: currentVal }
                              ]}
                            >
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="point" />
                              <YAxis />
                              <Tooltip />

                              {/* Past */}
                              <Line
                                type="linear"
                                dataKey="past"
                                stroke="#6c757d"
                                strokeWidth={2}
                                dot={{ r: 4 }}
                                name="Past"
                              />

                              {/* Current */}
                              <Line
                                type="linear"
                                dataKey="current"
                                stroke={
                                  curr.status === "High"
                                    ? "#dc3545"
                                    : curr.status === "Medium"
                                      ? "#ffc107"
                                      : "#198754"
                                }
                                strokeWidth={3}
                                dot={{ r: 5 }}
                                name="Current"
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>

                      </div>
                    );
                  })}
                </div>

                {/* RIGHT SIDE */}
                <div className="col-lg-5">
                  <div className="card p-4 h-100 shadow-sm border-0" style={{ background: "linear-gradient(135deg, #e0ebff 0%, #ffffff 100%)", borderRadius: "25px" }}>
                    <h4 className="fw-bold mb-4">{t("ai_insight", "AI Evolution Insight")}</h4>

                    <div className="mb-4" style={{ background: "#fff", padding: "20px", borderRadius: "15px" }}>
                      <h6 className="fw-bold text-success">🥗 {t("recommendations", "Recommendations:")}</h6>
                      <ul>
                        {dietTips.map((tip, i) => (
                          <li key={i} style={{ fontSize: "14px", marginBottom: "5px" }}>{tip}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="mb-4" style={{ background: "#0f69ff", color: "#fff", padding: "20px", borderRadius: "15px" }}>
                      <h6 className="fw-bold">💡 {t("comp_summary", "Comparison Summary:")}</h6>
                      <p style={{ fontSize: "14px", margin: 0, lineHeight: "1.6" }}>
                        {t("score_shifted", "Your Health Risk Score has shifted to")} <b>{healthScore}%</b> {t("from_prev", "from a previous")} <b>{selectedCompareReport.healthScore || healthScore}%</b>.
                        {healthScore < (selectedCompareReport.healthScore || 100)
                          ? t("great_progress", " Great progress!")
                          : t("follow_diet_plan", " Please follow the recommended diet plans.")}
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {processing && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="card p-5 mt-4 mx-auto shadow-lg no-print"
            style={{ width: "400px", background: "rgba(255,255,255,0.95)", borderRadius: "20px" }}
          >
            <h4 className="mb-3">🔍 {t("analyzing", "Analyzing Medical Data...")}</h4>
            <div className="progress mt-4" style={{ height: "10px" }}>
              <div className="progress-bar progress-bar-striped progress-bar-animated" style={{ width: "75%", backgroundColor: "#0f69ff" }}></div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;