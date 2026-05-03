const db = require("../config/db");

// GET stats (real data)
exports.getStats = async (req, res) => {
  try {
    const [[rideCount]] = await db.query(
      "SELECT COUNT(*) as total FROM rides WHERE user_id=? AND status='completed'",
      [req.user.id]
    );
    const [[spent]] = await db.query(
      "SELECT COALESCE(SUM(fare),0) as total FROM rides WHERE user_id=? AND status='completed'",
      [req.user.id]
    );
    const [[avgRating]] = await db.query(
      "SELECT COALESCE(AVG(r.rating),0) as avg FROM ratings r JOIN rides ri ON r.ride_id=ri.id WHERE ri.user_id=?",
      [req.user.id]
    );
    res.json({
      totalRides:  rideCount.total,
      totalSpent:  spent.total,
      avgRating:   parseFloat(avgRating.avg).toFixed(1),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET profile
exports.getProfile = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, name, email, phone, age, address, ec_name, ec_phone FROM users WHERE id=?",
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ message: "User nahi mila" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, age, address } = req.body;
    await db.query(
      "UPDATE users SET name=?, phone=?, age=?, address=? WHERE id=?",
      [name, phone, age, address, req.user.id]
    );
    res.json({ message: "Profile update ho gaya" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// UPDATE emergency contact
exports.updateEmergency = async (req, res) => {
  try {
    const { ec_name, ec_phone } = req.body;
    await db.query(
      "UPDATE users SET ec_name=?, ec_phone=? WHERE id=?",
      [ec_name, ec_phone, req.user.id]
    );
    res.json({ message: "Emergency contact save ho gaya" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
