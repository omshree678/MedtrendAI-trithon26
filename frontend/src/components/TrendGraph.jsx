import React from "react";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Title, Tooltip, Legend);

function TrendGraph() {
  const data = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May"],
    datasets: [
      {
        label: "Health Risk Score",
        data: [20, 35, 40, 30, 25],
        borderColor: "#1abc9c", // ocean green line
        backgroundColor: "rgba(26, 188, 156, 0.2)", // light green fill
        tension: 0.4,
        pointRadius: 5
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "top" },
      title: { display: true, text: "Health Risk Trend" }
    }
  };

  return (
    <div className="card shadow-sm p-4 mt-4">
      <h3 className="mb-3 fw-semibold">Health Trend Analysis</h3>
      <Line data={data} options={options} />
    </div>
  );
}

export default TrendGraph;