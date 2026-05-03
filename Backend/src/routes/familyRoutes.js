const express = require("express");
const router = express.Router();

// ✅ REGISTER
router.post("/register", (req, res) => {
  res.json({
    token: "dummy-token",
    family: req.body
  });
});

// ✅ LOGIN
router.post("/login", (req, res) => {
  res.json({
    token: "dummy-token",
    family: { name: "Test User" }
  });
});

// ✅ SENIOR PROFILE
router.get("/senior/profile", (req, res) => {
  res.json({
    name: "Senior User",
    phone: "9999999999"
  });
});

// ✅ SENIOR RIDES
router.get("/senior/rides", (req, res) => {
  res.json([
    { id: 1, from: "Home", to: "Hospital", status: "Completed" },
    { id: 2, from: "Home", to: "Market", status: "Ongoing" }
  ]);
});

module.exports = router;