const db = require("../config/db");

// ── GET wallet balance (user) ────────────────────────────────
exports.getBalance = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT balance FROM wallet WHERE user_id=?", [req.user.id]
    );
    if (!rows.length) {
      await db.query("INSERT IGNORE INTO wallet (user_id, balance) VALUES (?,0)", [req.user.id]);
      return res.json({ balance: 0 });
    }
    res.json({ balance: parseFloat(rows[0].balance) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── GET wallet transaction history (user) ───────────────────
exports.getHistory = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT wt.*, fm.name as topped_by_name
       FROM wallet_transactions wt
       LEFT JOIN family_members fm ON wt.topped_by = fm.id
       WHERE wt.user_id = ?
       ORDER BY wt.created_at DESC LIMIT 30`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── TOPUP wallet by family member ───────────────────────────
exports.topup = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0 || amount > 10000)
      return res.status(400).json({ message: "Amount 1–10000 ke beech hona chahiye" });

    const [fm] = await db.query(
      "SELECT user_id, name FROM family_members WHERE id=?", [req.user.id]
    );
    if (!fm.length) return res.status(403).json({ message: "Access denied" });

    const userId = fm[0].user_id;

    await db.query("INSERT IGNORE INTO wallet (user_id, balance) VALUES (?,0)", [userId]);
    await db.query(
      "UPDATE wallet SET balance = balance + ? WHERE user_id=?", [amount, userId]
    );
    await db.query(
      `INSERT INTO wallet_transactions (user_id, amount, type, description, topped_by)
       VALUES (?, ?, 'topup', ?, ?)`,
      [userId, amount, `Top-up by ${fm[0].name}`, req.user.id]
    );

    const [[wallet]] = await db.query("SELECT balance FROM wallet WHERE user_id=?", [userId]);
    res.json({ balance: parseFloat(wallet.balance), message: `₹${amount} add ho gaya!` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── PAY RIDE from wallet (user) ─────────────────────────────
exports.payRide = async (req, res) => {
  try {
    const { ride_id } = req.body;
    const [rides] = await db.query(
      "SELECT * FROM rides WHERE id=? AND user_id=? AND payment_status='pending'",
      [ride_id, req.user.id]
    );
    if (!rides.length)
      return res.status(404).json({ message: "Ride nahi mili ya pehle se paid hai" });

    const fare = rides[0].fare;

    const [[wallet]] = await db.query("SELECT balance FROM wallet WHERE user_id=?", [req.user.id]);
    if (!wallet || parseFloat(wallet.balance) < fare)
      return res.status(400).json({ message: `Wallet mein ₹${fare} nahi hain. Topup karo.` });

    await db.query("UPDATE wallet SET balance = balance - ? WHERE user_id=?", [fare, req.user.id]);
    await db.query(
      "UPDATE rides SET payment_status='paid', payment_method='upi' WHERE id=?", [ride_id]
    );
    await db.query(
      `INSERT INTO wallet_transactions (user_id, amount, type, description)
       VALUES (?, ?, 'debit', ?)`,
      [req.user.id, fare, `Ride #${ride_id} payment`]
    );

    const [[updated]] = await db.query("SELECT balance FROM wallet WHERE user_id=?", [req.user.id]);
    res.json({ balance: parseFloat(updated.balance), message: "Payment ho gaya!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── GET wallet balance for family dashboard ──────────────────
exports.getSeniorBalance = async (req, res) => {
  try {
    const [fm] = await db.query("SELECT user_id FROM family_members WHERE id=?", [req.user.id]);
    if (!fm.length) return res.status(403).json({ message: "Access denied" });

    const [rows] = await db.query("SELECT balance FROM wallet WHERE user_id=?", [fm[0].user_id]);
    res.json({ balance: rows.length ? parseFloat(rows[0].balance) : 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
