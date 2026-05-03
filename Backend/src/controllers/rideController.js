const db = require("../config/db");

// BOOK RIDE
exports.bookRide = async (req, res) => {
  try {
    const { pickup_name, pickup_lat, pickup_lng, dest_name, dest_lat, dest_lng, vehicle_type, distance_km, fare } = req.body;

    const otp = String(Math.floor(1000 + Math.random() * 9000));

    const [result] = await db.query(
      `INSERT INTO rides 
       (user_id, pickup_name, pickup_lat, pickup_lng, dest_name, dest_lat, dest_lng, vehicle_type, distance_km, fare, otp, status)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,'searching')`,
      [req.user.id, pickup_name, pickup_lat, pickup_lng, dest_name, dest_lat, dest_lng, vehicle_type, distance_km, fare, otp]
    );

    res.status(201).json({ rideId: result.insertId, otp, message: "Ride booked!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// MY RIDE HISTORY
exports.myRides = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT r.*, d.name as driver_name, d.phone as driver_phone, d.vehicle_type, d.plate_number
       FROM rides r
       LEFT JOIN drivers d ON r.driver_id = d.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET ONE RIDE
exports.getRide = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT r.*, d.name as driver_name, d.phone as driver_phone, d.plate_number
       FROM rides r
       LEFT JOIN drivers d ON r.driver_id = d.id
       WHERE r.id = ? AND r.user_id = ?`,
      [req.params.id, req.user.id]
    );
    if (!rows.length) return res.status(404).json({ message: "Ride nahi mili" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// CANCEL RIDE
exports.cancelRide = async (req, res) => {
  try {
    await db.query(
      "UPDATE rides SET status='cancelled' WHERE id=? AND user_id=?",
      [req.params.id, req.user.id]
    );
    res.json({ message: "Ride cancel ho gayi" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// RATE RIDE
exports.rateRide = async (req, res) => {
  try {
    const { rating } = req.body;
    const [rides] = await db.query("SELECT * FROM rides WHERE id=? AND user_id=?", [req.params.id, req.user.id]);
    if (!rides.length) return res.status(404).json({ message: "Ride nahi mili" });

    const ride = rides[0];
    await db.query(
      "INSERT INTO ratings (ride_id, user_id, driver_id, rating) VALUES (?,?,?,?)",
      [ride.id, req.user.id, ride.driver_id, rating]
    );

    // Update driver avg rating
    await db.query(
      "UPDATE drivers SET rating = (SELECT AVG(rating) FROM ratings WHERE driver_id=?) WHERE id=?",
      [ride.driver_id, ride.driver_id]
    );

    res.json({ message: "Rating de di!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
