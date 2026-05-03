const db = require("../config/db");

// ── TRIGGER SOS alert (during active ride) ──────────────────
exports.triggerSOS = async (req, res) => {
  try {
    const { ride_id, lat, lng } = req.body;

    await db.query(
      "INSERT INTO sos_alerts (ride_id, user_id, lat, lng) VALUES (?,?,?,?)",
      [ride_id || null, req.user.id, lat || null, lng || null]
    );

    const [rows] = await db.query(
      "SELECT ec_name, ec_phone, name, phone FROM users WHERE id=?",
      [req.user.id]
    );
    const user = rows[0] || {};
    res.json({
      message: "SOS logged",
      ec_name:   user.ec_name,
      ec_phone:  user.ec_phone,
      user_name: user.name,
      lat, lng,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── LOG route deviation ──────────────────────────────────────
exports.logDeviation = async (req, res) => {
  try {
    const { ride_id, current_lat, current_lng } = req.body;

    await db.query(
      "INSERT INTO sos_alerts (ride_id, user_id, lat, lng) VALUES (?,?,?,?)",
      [ride_id || null, req.user.id, current_lat || null, current_lng || null]
    );
    res.json({ message: "Deviation logged" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
