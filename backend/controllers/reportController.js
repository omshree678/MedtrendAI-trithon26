const { analyzeFile } = require("../services/aiAnalysis");

const analyzeReport = async (req, res) => {
  try {
    const filePath = req.file.path;
    const result = await analyzeFile(filePath);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to analyze report" });
  }
};

module.exports = { analyzeReport };