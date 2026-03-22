const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const { analyzeReport } = require("../controllers/reportController");

// Single file upload
router.post("/", upload.single("file"), analyzeReport);

module.exports = router;