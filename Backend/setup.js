// Run: node setup.js
// Agar password hai: node setup.js yourpassword

require("dotenv").config();
const mysql = require("mysql2/promise");

async function tryConnect(password) {
  const con = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: password,
    connectTimeout: 5000,
  });
  return con;
}

async function setup() {
  console.log("\n🔍 Senior Ride — Database Setup");
  console.log("================================\n");

  // Command line se password lo agar diya ho
  // Example: node setup.js mypassword
  const cmdPassword = process.argv[2];

  // Try karne wale passwords
  const attempts = cmdPassword
    ? [cmdPassword]
    : [
        process.env.DB_PASS || "",  // .env wala
        "",                          // empty (XAMPP default)
        "root",                      // common password
        "mysql",
        "1234",
        "12345",
        "password",
        "admin",
      ];

  let con = null;

  for (const pwd of attempts) {
    try {
      process.stdout.write(`⏳ Trying password: "${pwd || "(empty)"}" ... `);
      con = await tryConnect(pwd);
      console.log("✅ Connected!\n");

      // .env update kar do sahi password se
      const fs = require("fs");
      const envPath = require("path").join(__dirname, ".env");
      let envContent = fs.readFileSync(envPath, "utf8");
      envContent = envContent.replace(/DB_PASS=.*/, `DB_PASS=${pwd}`);
      fs.writeFileSync(envPath, envContent);
      console.log(`✅ .env automatically update ho gaya (DB_PASS=${pwd || "(empty)"})\n`);
      break;
    } catch (err) {
      console.log("❌ Failed");
    }
  }

  if (!con) {
    console.log("\n❌ Koi bhi password kaam nahi aaya!");
    console.log("\n📋 Solutions:\n");
    console.log("1. XAMPP use karta hai?");
    console.log("   → XAMPP Control Panel kholo → MySQL START karo → dubara run karo\n");
    console.log("2. Apna MySQL password pata hai?");
    console.log("   → node setup.js TERA_PASSWORD\n");
    console.log("3. MySQL Workbench se reset karo:");
    console.log("   → ALTER USER 'root'@'localhost' IDENTIFIED BY 'ride123';");
    console.log("   → phir: node setup.js ride123\n");
    process.exit(1);
  }

  // Database banao
  await con.query("CREATE DATABASE IF NOT EXISTS senior_ride");
  await con.query("USE senior_ride");
  console.log("✅ Database 'senior_ride' ready\n");

  // Tables banao
  const tables = [
    {
      name: "users",
      sql: `CREATE TABLE IF NOT EXISTS users (
        id         INT PRIMARY KEY AUTO_INCREMENT,
        name       VARCHAR(100) NOT NULL,
        email      VARCHAR(150) UNIQUE NOT NULL,
        phone      VARCHAR(15)  UNIQUE NOT NULL,
        password   VARCHAR(255) NOT NULL,
        age        INT,
        address    TEXT,
        ec_name    VARCHAR(100),
        ec_phone   VARCHAR(15),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`
    },
    {
      name: "drivers",
      sql: `CREATE TABLE IF NOT EXISTS drivers (
        id            INT PRIMARY KEY AUTO_INCREMENT,
        name          VARCHAR(100) NOT NULL,
        email         VARCHAR(150) UNIQUE NOT NULL,
        phone         VARCHAR(15)  UNIQUE NOT NULL,
        password      VARCHAR(255) NOT NULL,
        vehicle_type  ENUM('Bike','Auto','Car (4-Seater)','SUV (7-Seater)') NOT NULL,
        plate_number  VARCHAR(20),
        rating        DECIMAL(2,1) DEFAULT 5.0,
        total_rides   INT DEFAULT 0,
        is_available  BOOLEAN DEFAULT TRUE,
        current_lat   DECIMAL(10,7),
        current_lng   DECIMAL(10,7),
        created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )`
    },
    {
      name: "rides",
      sql: `CREATE TABLE IF NOT EXISTS rides (
        id             INT PRIMARY KEY AUTO_INCREMENT,
        user_id        INT,
        driver_id      INT,
        pickup_name    TEXT,
        pickup_lat     DECIMAL(10,7),
        pickup_lng     DECIMAL(10,7),
        dest_name      TEXT,
        dest_lat       DECIMAL(10,7),
        dest_lng       DECIMAL(10,7),
        vehicle_type   VARCHAR(50),
        distance_km    DECIMAL(5,1),
        fare           INT,
        otp            VARCHAR(4),
        status         ENUM('searching','found','journey','completed','cancelled') DEFAULT 'searching',
        payment_method ENUM('cash','upi','card') DEFAULT 'cash',
        payment_status ENUM('pending','paid') DEFAULT 'pending',
        start_time     TIMESTAMP NULL,
        end_time       TIMESTAMP NULL,
        created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id)   REFERENCES users(id),
        FOREIGN KEY (driver_id) REFERENCES drivers(id)
      )`
    },
    {
      name: "ratings",
      sql: `CREATE TABLE IF NOT EXISTS ratings (
        id         INT PRIMARY KEY AUTO_INCREMENT,
        ride_id    INT,
        user_id    INT,
        driver_id  INT,
        rating     TINYINT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (ride_id) REFERENCES rides(id)
      )`
    },

    // ── FEATURE 2: Smart SOS + Route Deviation ──────────────
    {
      name: "sos_alerts",
      sql: `CREATE TABLE IF NOT EXISTS sos_alerts (
        id           INT PRIMARY KEY AUTO_INCREMENT,
        ride_id      INT,
        user_id      INT,
        triggered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        lat          DECIMAL(10,7),
        lng          DECIMAL(10,7),
        resolved     BOOLEAN DEFAULT FALSE,
        FOREIGN KEY (ride_id) REFERENCES rides(id),
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`
    },

    // ── FEATURE 3: Family Dashboard ──────────────────────────
    {
      name: "family_members",
      sql: `CREATE TABLE IF NOT EXISTS family_members (
        id           INT PRIMARY KEY AUTO_INCREMENT,
        user_id      INT NOT NULL,
        name         VARCHAR(100) NOT NULL,
        phone        VARCHAR(15)  NOT NULL,
        relation     VARCHAR(50),
        email        VARCHAR(150),
        password     VARCHAR(255) NOT NULL,
        created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`
    },

    // ── FEATURE 4: Senior Wallet + Family Top-up ─────────────
    {
      name: "wallet",
      sql: `CREATE TABLE IF NOT EXISTS wallet (
        id         INT PRIMARY KEY AUTO_INCREMENT,
        user_id    INT UNIQUE NOT NULL,
        balance    DECIMAL(10,2) DEFAULT 0.00,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`
    },
    {
      name: "wallet_transactions",
      sql: `CREATE TABLE IF NOT EXISTS wallet_transactions (
        id           INT PRIMARY KEY AUTO_INCREMENT,
        user_id      INT NOT NULL,
        amount       DECIMAL(10,2) NOT NULL,
        type         ENUM('topup','debit','refund') NOT NULL,
        description  VARCHAR(255),
        topped_by    INT DEFAULT NULL,
        created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id)   REFERENCES users(id),
        FOREIGN KEY (topped_by) REFERENCES family_members(id)
      )`
    }
  ];

  for (const table of tables) {
    await con.query(table.sql);
    console.log(`✅ Table '${table.name}' ready`);
  }

  // ── rides mein booked_by_family column add karo ────────────
  try {
    await con.query(`ALTER TABLE rides ADD COLUMN IF NOT EXISTS booked_by_family INT DEFAULT NULL`);
    await con.query(`ALTER TABLE rides ADD CONSTRAINT fk_booked_by FOREIGN KEY (booked_by_family) REFERENCES family_members(id)`);
    console.log("✅ rides table updated (booked_by_family)");
  } catch (err) { /* Already exists — ignore */ }

  // ── Auto-wallet trigger ────────────────────────────────────
  try {
    await con.query(`DROP TRIGGER IF EXISTS create_wallet_on_register`);
    await con.query(`
      CREATE TRIGGER create_wallet_on_register
      AFTER INSERT ON users
      FOR EACH ROW
        INSERT INTO wallet (user_id, balance) VALUES (NEW.id, 0.00)
    `);
    console.log("✅ Trigger 'create_wallet_on_register' ready");
  } catch (err) {
    console.log("⚠️  Trigger skipped:", err.message);
  }

  await con.end();
  console.log("\n🎉 Sab kuch setup ho gaya!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("▶️  Ab run karo: npm run dev\n");
}

setup().catch(err => {
  console.error("\n❌ Unexpected error:", err.message);
  process.exit(1);
});
