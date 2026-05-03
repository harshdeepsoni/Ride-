-- ═══════════════════════════════════════════════════════════
-- SENIOR RIDE — NEW FEATURES MIGRATION
-- Run this AFTER the existing tables.sql
-- Command: Run this file in MySQL Workbench or phpMyAdmin
-- ═══════════════════════════════════════════════════════════

USE senior_ride;

-- ─────────────────────────────────────────────────────────
-- FEATURE 2: Smart SOS + Route Deviation
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sos_alerts (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  ride_id      INT,
  user_id      INT,
  triggered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  lat          DECIMAL(10,7),
  lng          DECIMAL(10,7),
  resolved     BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (ride_id) REFERENCES rides(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ─────────────────────────────────────────────────────────
-- FEATURE 3: Family Dashboard
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS family_members (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  user_id      INT NOT NULL,
  name         VARCHAR(100) NOT NULL,
  phone        VARCHAR(15)  NOT NULL,
  relation     VARCHAR(50),
  email        VARCHAR(150),
  password     VARCHAR(255) NOT NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

ALTER TABLE rides ADD COLUMN IF NOT EXISTS booked_by_family INT DEFAULT NULL;
ALTER TABLE rides ADD CONSTRAINT fk_booked_by FOREIGN KEY (booked_by_family) REFERENCES family_members(id);

-- ─────────────────────────────────────────────────────────
-- FEATURE 4: Senior Wallet + Family Top-up
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS wallet (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  user_id    INT UNIQUE NOT NULL,
  balance    DECIMAL(10,2) DEFAULT 0.00,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS wallet_transactions (
  id           INT PRIMARY KEY AUTO_INCREMENT,
  user_id      INT NOT NULL,
  amount       DECIMAL(10,2) NOT NULL,
  type         ENUM('topup','debit','refund') NOT NULL,
  description  VARCHAR(255),
  topped_by    INT DEFAULT NULL,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)   REFERENCES users(id),
  FOREIGN KEY (topped_by) REFERENCES family_members(id)
);

-- Auto-create wallet when a user registers
DROP TRIGGER IF EXISTS create_wallet_on_register;
CREATE TRIGGER create_wallet_on_register
AFTER INSERT ON users
FOR EACH ROW
  INSERT INTO wallet (user_id, balance) VALUES (NEW.id, 0.00);
