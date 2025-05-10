-- Jay's Pass-Thru Database Setup
-- Run this in your MySQL client or phpMyAdmin

CREATE DATABASE IF NOT EXISTS jays_passthru;
USE jays_passthru;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  image_url VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  table_number VARCHAR(50) NOT NULL,
  items TEXT NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  status ENUM('Pending', 'Preparing', 'Ready') DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample products (optional)
INSERT INTO products (name, price) VALUES
  ('Cheeseburger', 150.00),
  ('Fries', 60.00),
  ('Iced Tea', 45.00),
  ('Chicken Sandwich', 130.00);
