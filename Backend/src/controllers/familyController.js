const bcrypt = require("bcryptjs");
const jwt    = require("jsonwebtoken");
const db     = require("../config/db");

const makeToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });

// ── REGISTER family member (linked to a senior user_id) ─────
exports.register = async (req, res) => {
  try {
    const { user_id, name, phone, relation, email, password } = req.body;
    if (!user_id || !name || !phone || !password)
      return res.status(400).json({ message: "user_id, name, phone, password zaroori hain" });

    // Verify senior exists
    const [senior] = await db.query("SELECT id, name FROM users WHERE id=?", [user_id]);
    if (!senior.length)
      return res.status(404).json({ message: "Senior user nahi mila" });

    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO family_members (user_id, name, phone, relation, email, password) VALUES (?,?,?,?,?,?)",
      [user_id, name, phone, relation || "Family", email || null, hash]
    );

    const token = makeToken(result.insertId, "family");
    res.status(201).json({
      token,
      family: { id: result.insertId, name, phone, relation, email, senior: senior[0] },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── LOGIN family member ──────────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password)
      return res.status(400).json({ message: "Phone aur password daalo" });

    const [rows] = await db.query(
      `SELECT fm.*, u.name as senior_name, u.email as senior_email, u.phone as senior_phone
       FROM family_members fm
       JOIN users u ON fm.user_id = u.id
       WHERE fm.phone=?`,
      [phone]
    );
    if (!rows.length)
      return res.status(400).json({ message: "Phone registered nahi hai" });

    const fm = rows[0];
    const ok = await bcrypt.compare(password, fm.password);
    if (!ok)
      return res.status(400).json({ message: "Password galat hai" });

    const token = makeToken(fm.id, "family");
    res.json({
      token,
      family: {
        id: fm.id, name: fm.name, phone: fm.phone, relation: fm.relation,
        user_id: fm.user_id,
        senior: { name: fm.senior_name, email: fm.senior_email, phone: fm.senior_phone },
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── GET senior's ride history (for family dashboard) ────────
exports.getSeniorRides = async (req, res) => {
  try {
    const [fm] = await db.query("SELECT user_id FROM family_members WHERE id=?", [req.user.id]);
    if (!fm.length) return res.status(403).json({ message: "Access denied" });

    const [rides] = await db.query(
      `SELECT r.*, d.name as driver_name, d.phone as driver_phone, d.plate_number,
              f.name as booked_by_name
       FROM rides r
       LEFT JOIN drivers d ON r.driver_id = d.id
       LEFT JOIN family_members f ON r.booked_by_family = f.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC LIMIT 20`,
      [fm[0].user_id]
    );
    res.json(rides);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── BOOK RIDE on behalf of senior ───────────────────────────
exports.bookForSenior = async (req, res) => {
  try {
    const [fm] = await db.query("SELECT user_id FROM family_members WHERE id=?", [req.user.id]);
    if (!fm.length) return res.status(403).json({ message: "Access denied" });

    const { pickup_name, pickup_lat, pickup_lng, dest_name, dest_lat, dest_lng,
            vehicle_type, distance_km, fare } = req.body;

    const otp = String(Math.floor(1000 + Math.random() * 9000));
    const [result] = await db.query(
      `INSERT INTO rides
       (user_id, pickup_name, pickup_lat, pickup_lng, dest_name, dest_lat, dest_lng,
        vehicle_type, distance_km, fare, otp, status, booked_by_family)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,'searching',?)`,
      [fm[0].user_id, pickup_name, pickup_lat, pickup_lng, dest_name, dest_lat, dest_lng,
       vehicle_type, distance_km, fare, otp, req.user.id]
    );

    res.status(201).json({ rideId: result.insertId, otp, message: "Ride booked for senior!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── GET senior profile (for family dashboard) ───────────────
exports.getSeniorProfile = async (req, res) => {
  try {
    const [fm] = await db.query("SELECT user_id FROM family_members WHERE id=?", [req.user.id]);
    if (!fm.length) return res.status(403).json({ message: "Access denied" });

    const [rows] = await db.query(
      "SELECT id, name, email, phone, age, address, ec_name, ec_phone FROM users WHERE id=?",
      [fm[0].user_id]
    );
    if (!rows.length) return res.status(404).json({ message: "Senior nahi mila" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
