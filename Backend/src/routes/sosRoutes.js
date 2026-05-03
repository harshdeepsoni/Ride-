const express = require("express");
const router = express.Router();

// SOS Trigger
router.post("/trigger", (req, res) => {
  console.log("🚨 SOS Triggered:", req.body);
  res.json({ success: true, message: "SOS sent" });
});

// Route deviation
router.post("/deviation", (req, res) => {
  console.log("⚠️ Route deviation:", req.body);
  res.json({ success: true });
});

module.exports = router;