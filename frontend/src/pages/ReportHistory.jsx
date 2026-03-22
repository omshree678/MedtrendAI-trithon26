import React from "react";
import { useTranslation } from "react-i18next";

function ReportHistory({ uploadedReports }) {
  const { t } = useTranslation();

  // Use uploadedReports if provided, otherwise fallback to dummy data
  const reports = uploadedReports || [
    { id: 1, name: "Blood Test Report", date: "12 Jan 2023" },
    { id: 2, name: "Cholesterol Test", date: "15 Mar 2024" },
    { id: 3, name: "Liver Function Test", date: "20 Aug 2024" }
  ];

  return (
    <div className="container mt-4">

      <h2 className="fw-bold mb-4">{t("reportHistory")}</h2>

      <div className="row g-3">
        {reports.map((report) => (
          <div key={report.id} className="col-md-4">
            <div className="card shadow-sm p-3 hover-shadow" style={{ transition: "transform 0.2s" }}>
              
              <h5>{report.name}</h5>
              
              <p className="text-muted">Date: {report.date}</p>
              
              <button
                className="btn"
                style={{
                  backgroundColor: "#1abc9c",
                  color: "white",
                  borderRadius: "6px"
                }}
              >
                View Report
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}

export default ReportHistory;