const express = require("express");
const router = express.Router();

// 💰 Wallet Balance
router.get("/balance", (req, res) => {
  res.json({
    success: true,
    balance: 1200
  });
});

// 📜 Wallet History (THIS IS MISSING — ADD THIS)
router.get("/history", (req, res) => {
  res.json({
    success: true,
    history: [
      {
        id: 1,
        type: "debit",
        amount: 200,
        description: "Ride to Jaipur",
        date: "2026-04-01"
      },
      {
        id: 2,
        type: "credit",
        amount: 500,
        description: "Wallet Recharge",
        date: "2026-03-30"
      }
    ]
  });
});

// 👨‍🦳 Senior Wallet Balance (for family dashboard)
router.get("/senior/balance", (req, res) => {
  res.json({
    success: true,
    balance: 1200
  });
});

module.exports = router;