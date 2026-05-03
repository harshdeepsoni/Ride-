const bcrypt     = require("bcryptjs");
const jwt        = require("jsonwebtoken");
const db         = require("../config/db");
const nodemailer = require("nodemailer");

const makeToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "7d" });

// OTP in-memory store: email -> { otp, expiry, userData }
const otpStore = new Map();

// ── SEND OTP ──────────────────────────────────────────
exports.sendOtp = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !name.trim())
      return res.status(400).json({ field: "name", message: "Naam zaroori hai" });

    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email)
      return res.status(400).json({ field: "email", message: "Email daalo" });
    if (!emailRx.test(email))
      return res.status(400).json({ field: "email", message: "Valid email daalo (e.g. abc@gmail.com)" });

    if (!phone)
      return res.status(400).json({ field: "phone", message: "Phone daalo" });
    if (!/^\d{10}$/.test(phone))
      return res.status(400).json({ field: "phone", message: "Phone exactly 10 digits ka hona chahiye" });

    if (!password)
      return res.status(400).json({ field: "password", message: "Password daalo" });
    if (password.length < 6)
      return res.status(400).json({ field: "password", message: "Password kam se kam 6 characters ka ho" });

    const [exists] = await db.query(
      "SELECT id, email, phone FROM users WHERE email=? OR phone=?", [email, phone]
    );
    if (exists.length) {
      const dup = exists[0];
      if (dup.email === email)
        return res.status(400).json({ field: "email", message: "Ye email pehle se registered hai" });
      return res.status(400).json({ field: "phone", message: "Ye phone pehle se registered hai" });
    }

    const otp    = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = Date.now() + 5 * 60 * 1000; // 5 minutes

    otpStore.set(email, { otp, expiry, userData: { name, email, phone, password } });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    await transporter.sendMail({
      from: `"Senior Ride" <${process.env.EMAIL_USER}>`,
      to:   email,
      subject: "Senior Ride – OTP Verification",
      html: `
        <div style="font-family:sans-serif;max-width:420px;margin:auto;border:1px solid #f97316;border-radius:14px;padding:32px;background:#fff">
          <h2 style="color:#f97316;text-align:center;margin-bottom:8px">🚗 Senior Ride</h2>
          <p style="text-align:center;color:#555;margin-bottom:24px">Account Verification</p>
          <p>Namaste <b>${name}</b>,</p>
          <p style="color:#444">Aapka OTP hai. Ise 5 minute ke andar daalo:</p>
          <div style="text-align:center;margin:28px 0">
            <span style="font-size:40px;font-weight:bold;letter-spacing:12px;color:#ea580c;background:#fff7ed;padding:16px 28px;border-radius:10px;border:2px dashed #f97316">${otp}</span>
          </div>
          <p style="color:#999;font-size:12px;text-align:center">Ye OTP sirf 5 minute ke liye valid hai. Kisi ko share mat karo.</p>
          <hr style="border:none;border-top:1px solid #ffe4cc;margin:20px 0">
          <p style="color:#bbb;font-size:11px;text-align:center">Senior Ride – Safe rides for elders 🙏</p>
        </div>
      `,
    });

    res.json({ message: `OTP bhej diya gaya hai ${email} pe`, email });
  } catch (err) {
    console.error("Send OTP error:", err);
    res.status(500).json({ message: "OTP bhejne mein problem aayi: " + err.message });
  }
};

// ── VERIFY OTP + REGISTER ─────────────────────────────
exports.verifyOtpAndRegister = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!otp || otp.trim().length !== 6)
      return res.status(400).json({ field: "otp", message: "6-digit OTP daalo" });

    const stored = otpStore.get(email);
    if (!stored)
      return res.status(400).json({ field: "otp", message: "OTP nahi mila. Pehle OTP mangao" });
    if (Date.now() > stored.expiry) {
      otpStore.delete(email);
      return res.status(400).json({ field: "otp", message: "OTP expire ho gaya. Dobara OTP mangao" });
    }
    if (stored.otp !== otp.trim())
      return res.status(400).json({ field: "otp", message: "Galat OTP hai. Dobara check karo" });

    const { name, email: userEmail, phone, password } = stored.userData;
    otpStore.delete(email);

    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO users (name, email, phone, password) VALUES (?,?,?,?)",
      [name, userEmail, phone, hash]
    );

    const token = makeToken(result.insertId, "user");
    res.status(201).json({ token, user: { id: result.insertId, name, email: userEmail, phone } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── USER LOGIN ────────────────────────────────────────
exports.userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email)
      return res.status(400).json({ field: "email", message: "Email daalo" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return res.status(400).json({ field: "email", message: "Valid email daalo" });
    if (!password)
      return res.status(400).json({ field: "password", message: "Password daalo" });

    const [rows] = await db.query("SELECT * FROM users WHERE email=?", [email]);
    if (!rows.length)
      return res.status(400).json({ field: "email", message: "Ye email registered nahi hai" });

    const user = rows[0];
    const ok   = await bcrypt.compare(password, user.password);
    if (!ok)
      return res.status(400).json({ field: "password", message: "Password galat hai" });

    const token = makeToken(user.id, "user");
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, phone: user.phone } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── USER REGISTER (fallback, OTP wala flow prefer karo) ───
exports.userRegister = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password)
      return res.status(400).json({ message: "Sab fields bharo" });

    const [exists] = await db.query(
      "SELECT id FROM users WHERE email=? OR phone=?", [email, phone]
    );
    if (exists.length)
      return res.status(400).json({ message: "Email ya phone already registered hai" });

    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO users (name, email, phone, password) VALUES (?,?,?,?)",
      [name, email, phone, hash]
    );

    const token = makeToken(result.insertId, "user");
    res.status(201).json({ token, user: { id: result.insertId, name, email, phone } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── DRIVER REGISTER ───────────────────────────────────
exports.driverRegister = async (req, res) => {
  try {
    const { name, email, phone, password, vehicle_type, plate_number } = req.body;
    if (!name || !email || !phone || !password || !vehicle_type || !plate_number)
      return res.status(400).json({ message: "Sab fields bharo" });

    const [exists] = await db.query(
      "SELECT id FROM drivers WHERE email=? OR phone=?", [email, phone]
    );
    if (exists.length)
      return res.status(400).json({ message: "Already registered" });

    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO drivers (name, email, phone, password, vehicle_type, plate_number) VALUES (?,?,?,?,?,?)",
      [name, email, phone, hash, vehicle_type, plate_number]
    );

    const token = makeToken(result.insertId, "driver");
    res.status(201).json({ token, driver: { id: result.insertId, name, email, phone, vehicle_type, plate_number } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── DRIVER LOGIN ──────────────────────────────────────
exports.driverLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email)
      return res.status(400).json({ field: "email", message: "Email daalo" });
    if (!password)
      return res.status(400).json({ field: "password", message: "Password daalo" });

    const [rows] = await db.query("SELECT * FROM drivers WHERE email=?", [email]);
    if (!rows.length)
      return res.status(400).json({ field: "email", message: "Ye email registered nahi hai" });

    const driver = rows[0];
    const ok     = await bcrypt.compare(password, driver.password);
    if (!ok)
      return res.status(400).json({ field: "password", message: "Password galat hai" });

    const token = makeToken(driver.id, "driver");
    res.json({ token, driver: { id: driver.id, name: driver.name, email: driver.email, phone: driver.phone, vehicle_type: driver.vehicle_type, plate_number: driver.plate_number } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
