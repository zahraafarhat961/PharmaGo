CREATE DATABASE IF NOT EXISTS `pharmago_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `pharmago_db`;

-- -------------------------------------------------------------------
-- 1. User Table (Authentication & Shared Credentials)
-- Table user with email, password, and phone
-- -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `user` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(50) DEFAULT NULL,
  `role` VARCHAR(50) NOT NULL DEFAULT 'customer'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE OR REPLACE VIEW `tbl_user` AS SELECT * FROM `user`;
CREATE OR REPLACE VIEW `users` AS SELECT * FROM `user`;

-- -------------------------------------------------------------------
-- 2. Patient Table (Customer / Patient Profile)
-- Connected to user; removed: current medications, emergency contact,
-- existing conditions, allergies, role, phone, password hash, email
-- -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `patient` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `full_name` VARCHAR(150) NOT NULL,
  `date_of_birth` DATE DEFAULT NULL,
  `gender` ENUM('Male', 'Female', 'Other') DEFAULT NULL,
  `blood_group` VARCHAR(10) DEFAULT NULL,
  `health_notes` TEXT DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  INDEX (`user_id`),
  CONSTRAINT `fk_patient_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------------
-- 3. Pharmacist Table (Pharmacy Staff)
-- Connected to user; removed: role, phone, email, password hash;
-- added column certificates varchar
-- -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `pharmacist` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `full_name` VARCHAR(150) NOT NULL,
  `certificates` VARCHAR(255) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  INDEX (`user_id`),
  CONSTRAINT `fk_pharmacist_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------------
-- 4. Product Categories
-- Removed: icon, description, is_active, slug
-- -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------------
-- 5. Products & Medicines
-- Removed: side_effects, discount_price, package_size, strength,
-- generic_name, comparison_notes; added: bar_code_serial
-- -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `category_id` INT NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `bar_code_serial` VARCHAR(100) DEFAULT NULL,
  `brand` VARCHAR(150) DEFAULT NULL,
  `dosage_form` VARCHAR(100) DEFAULT 'Tablet',
  `price` DECIMAL(10, 2) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `instructions` TEXT DEFAULT NULL,
  `prescription_required` TINYINT(1) NOT NULL DEFAULT 0,
  `image_url` VARCHAR(500) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  INDEX (`category_id`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------------
-- 6. Orders
-- Removed: order_number, total_amount, net_amount, delivery_fee, payment_method
-- -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `discount_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `payment_status` ENUM('pending', 'paid', 'failed') NOT NULL DEFAULT 'pending',
  `order_status` ENUM('Pending', 'Processing', 'Approved', 'Shipped', 'Delivered', 'Not Delivered', 'Cancelled') NOT NULL DEFAULT 'Pending',
  `shipping_address` TEXT NOT NULL,
  `contact_phone` VARCHAR(50) NOT NULL,
  `order_notes` TEXT DEFAULT NULL,
  INDEX (`user_id`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------------
-- 7. Relation Contains (Order Items)
-- Removed: total_price, prescription; added: frequency, date
-- -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `contains` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `unit_price` DECIMAL(10, 2) NOT NULL,
  `frequency` VARCHAR(100) DEFAULT NULL,
  `date` DATE DEFAULT NULL,
  INDEX (`order_id`),
  INDEX (`product_id`),
  CONSTRAINT `fk_contains_order` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_contains_product` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE OR REPLACE VIEW `order_items` AS SELECT * FROM `contains`;

-- -------------------------------------------------------------------
-- 8. Customer Health Assessments & Screenings
-- Removed: risk_level, recommendations, assessment_type, systolic_bp,
-- blood_glucose_mg_dl; added: date
-- -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `health_assessments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `height_cm` DECIMAL(5, 2) DEFAULT NULL,
  `weight_kg` DECIMAL(5, 2) DEFAULT NULL,
  `diastolic_bp` INT DEFAULT NULL,
  `risk_score` INT DEFAULT 0,
  `date` DATE DEFAULT NULL,
  INDEX (`user_id`),
  CONSTRAINT `fk_assessments_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------------
-- 9. Medication Refill Reminders
-- Removed: medication_name, days_supply, quantity_remaining
-- -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `refill_reminders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `product_id` INT DEFAULT NULL,
  `dosage` VARCHAR(100) NOT NULL,
  `frequency` VARCHAR(100) NOT NULL,
  `reminder_time` TIME NOT NULL,
  `next_refill_date` DATE NOT NULL,
  `status` ENUM('active', 'paused', 'completed') NOT NULL DEFAULT 'active',
  `notification_notes` TEXT DEFAULT NULL,
  INDEX (`user_id`),
  INDEX (`product_id`),
  CONSTRAINT `fk_refill_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_refill_product` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------------
-- 10. Consultations & Customer Inquiries
-- Removed: sender_name, sender_email, sender_phone
-- -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `consultations` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `type` ENUM('consultation', 'inquiry') NOT NULL DEFAULT 'consultation',
  `user_id` INT DEFAULT NULL,
  `pharmacist_id` INT DEFAULT NULL,
  `subject` VARCHAR(200) NOT NULL,
  `question` TEXT NOT NULL,
  `urgency` ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
  `status` ENUM('Open', 'In Review', 'Answered', 'Closed') NOT NULL DEFAULT 'Open',
  `pharmacist_reply` TEXT DEFAULT NULL,
  `replied_at` DATETIME DEFAULT NULL,
  INDEX (`user_id`),
  INDEX (`pharmacist_id`),
  CONSTRAINT `fk_consultations_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_consultations_pharmacist` FOREIGN KEY (`pharmacist_id`) REFERENCES `user`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------------------
-- 11. AI-Locked Products (Contraindicated Medications per Patient)
-- -------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `locked_products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `reason` TEXT NOT NULL,
  `locked_by` VARCHAR(50) NOT NULL DEFAULT 'AI Assistant',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `uniq_user_product` (`user_id`, `product_id`),
  INDEX (`user_id`),
  INDEX (`product_id`),
  CONSTRAINT `fk_locked_user` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_locked_product` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
