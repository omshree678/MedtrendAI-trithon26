const fs = require("fs");

async function analyzeFile(filePath) {
  // TODO: Replace this with real AI extraction
  // Example: parse PDF or image and extract biomarkers
  const biomarkers = [
    { name: "Cholesterol", value: "195 mg/dL", status: "Medium" },
    { name: "Glucose", value: "105 mg/dL", status: "Normal" },
    { name: "Sugar", value: "130 mg/dL", status: "Medium" },
  ];

  const graphData = [
    { year: "2019", value: 180 },
    { year: "2020", value: 185 },
    { year: "2021", value: 190 },
    { year: "2022", value: 195 },
    { year: "2023", value: 200 },
  ];

  const healthScore = 68; // Example health risk score
  const alerts = ["Cholesterol is moderately high", "Glucose is normal"];

  // Optionally delete file after processing
  fs.unlinkSync(filePath);

  return { biomarkers, graphData, healthScore, alerts };
}

module.exports = { analyzeFile };