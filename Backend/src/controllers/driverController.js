const db = require("../config/db");

// GET driver profile
exports.getProfile = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, email, phone, vehicle_type, plate_number, rating, total_rides, is_available FROM drivers WHERE id=?",
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ message: "Driver nahi mila" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE location (called every 3 sec from driver app)
exports.updateLocation = async (req, res) => {
  try {
    const { lat, lng } = req.body;
    await db.query(
      "UPDATE drivers SET current_lat=?, current_lng=? WHERE id=?",
      [lat, lng, req.user.id]
    );
    res.json({ message: "Location updated" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// TOGGLE availability
exports.toggleAvailable = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT is_available FROM drivers WHERE id=?", [req.user.id]);
    const newVal = !rows[0].is_available;
    await db.query("UPDATE drivers SET is_available=? WHERE id=?", [newVal, req.user.id]);
    res.json({ is_available: newVal });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ACCEPT ride
exports.acceptRide = async (req, res) => {
  try {
    await db.query(
      "UPDATE rides SET driver_id=?, status='found' WHERE id=? AND status='searching'",
      [req.user.id, req.params.id]
    );
    res.json({ message: "Ride accept kar li" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// START ride (OTP verify)
exports.startRide = async (req, res) => {
  try {
    const { otp } = req.body;
    const [rows] = await db.query(
      "SELECT * FROM rides WHERE id=? AND driver_id=?",
      [req.params.id, req.user.id]
    );
    if (!rows.length) return res.status(404).json({ message: "Ride nahi mili" });
    if (rows[0].otp !== otp) return res.status(400).json({ message: "Wrong OTP" });

    await db.query(
      "UPDATE rides SET status='journey', start_time=NOW() WHERE id=?",
      [req.params.id]
    );
    res.json({ message: "Ride start!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// COMPLETE ride
exports.completeRide = async (req, res) => {
  try {
    await db.query(
      "UPDATE rides SET status='completed', end_time=NOW() WHERE id=? AND driver_id=?",
      [req.params.id, req.user.id]
    );
    // increment total rides
    await db.query("UPDATE drivers SET total_rides = total_rides + 1 WHERE id=?", [req.user.id]);
    res.json({ message: "Ride complete!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET current active ride
exports.currentRide = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT r.*, u.name as user_name, u.phone as user_phone, u.ec_name, u.ec_phone
       FROM rides r
       JOIN users u ON r.user_id = u.id
       WHERE r.driver_id=? AND r.status IN ('found','journey')
       LIMIT 1`,
      [req.user.id]
    );
    res.json(rows[0] || null);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
