require("dotenv").config();
const express   = require("express");
const cors      = require("cors");
const http      = require("http");
const { Server } = require("socket.io");

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

// ── Middleware ─────────────────────────────────────────
app.use(cors({ origin: "*" }));
app.use(express.json());

// ── Routes ─────────────────────────────────────────────
app.use("/api/auth",    require("./src/routes/authRoutes"));
app.use("/api/user",    require("./src/routes/userRoutes"));
app.use("/api/ride",    require("./src/routes/rideRoutes"));
app.use("/api/driver",  require("./src/routes/driverRoutes"));

// ── NEW FEATURE ROUTES ──────────────────────────────────────
app.use("/api/family",  require("./src/routes/familyRoutes"));   // Feature 3: Family Dashboard
app.use("/api/wallet",  require("./src/routes/walletRoutes"));   // Feature 4: Senior Wallet
app.use("/api/sos",     require("./src/routes/sosRoutes"));      // Feature 2: SOS + Route Deviation

// ── Health check ───────────────────────────────────────
app.get("/", (req, res) => res.json({ message: "Senior Ride API running ✅" }));

// ── Socket.io ──────────────────────────────────────────
require("./src/socket/rideSocket")(io);

// ── DB Test + Start ────────────────────────────────────
const db   = require("./src/config/db");
const PORT = process.env.PORT || 5000;

server.listen(PORT, async () => {
  try {
    await db.query("SELECT 1");
    console.log("✅ MySQL connected");
  } catch (err) {
    console.error("❌ MySQL error:", err.message);
  }
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
