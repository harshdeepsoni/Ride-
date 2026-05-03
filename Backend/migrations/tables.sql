-- Pehle database banao
CREATE DATABASE IF NOT EXISTS senior_ride;
USE senior_ride;

-- USERS (passengers)
CREATE TABLE IF NOT EXISTS users (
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
);

-- DRIVERS
CREATE TABLE IF NOT EXISTS drivers (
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
);

-- RIDES
CREATE TABLE IF NOT EXISTS rides (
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
);

-- RATINGS
CREATE TABLE IF NOT EXISTS ratings (
  id         INT PRIMARY KEY AUTO_INCREMENT,
  ride_id    INT,
  user_id    INT,
  driver_id  INT,
  rating     TINYINT CHECK(rating BETWEEN 1 AND 5),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (ride_id) REFERENCES rides(id)
);
