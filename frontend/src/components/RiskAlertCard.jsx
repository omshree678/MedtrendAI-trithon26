import React from "react";

function RiskAlertCard() {
  const alerts = [
    {
      id: 1,
      message:
        "Your fasting sugar has increased steadily for the past 3 years. If this trend continues, diabetes risk may become high within 2 years."
    },
    {
      id: 2,
      message:
        "Your cholesterol levels are gradually rising. Consider lifestyle changes and medical consultation."
    }
  ];

  return (
    <div>
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className="card border-danger shadow-sm mb-3 p-3"
          style={{ backgroundColor: "#fff5f5" }}
        >
          <h5 className="text-danger fw-bold">⚠ Risk Alert</h5>
          <p className="mb-0">{alert.message}</p>
        </div>
      ))}
    </div>
  );
}

export default RiskAlertCard;