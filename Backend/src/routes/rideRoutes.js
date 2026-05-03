const express = require("express");
const router = express.Router();  

// 🚗 Book Ride API
router.post("/book", (req, res) => {
  console.log("🚗 Ride booked:", req.body);

  res.json({
    success: true,
    rideId: Math.floor(Math.random() * 10000),
  });
});

// 📜 Ride History API (FIX ADDED)
router.get("/history", (req, res) => {
  res.json({
    success: true,
    rides: [
      {
        id: 1,
        pickup: "Jaipur",
        destination: "Delhi",
        fare: 500,
        date: "2026-04-01"
      },
      {
        id: 2,
        pickup: "Ajmer",
        destination: "Jaipur",
        fare: 300,
        date: "2026-03-28"
      }
    ]
  });
});

module.exports = router;