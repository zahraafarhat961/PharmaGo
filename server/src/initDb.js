import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

export async function initializeDatabase() {
  const host = process.env.DB_HOST || 'localhost';
  const user = process.env.DB_USER || 'root';
  const password = process.env.DB_PASSWORD || '';
  const port = parseInt(process.env.DB_PORT || '3306', 10);
  const dbName = process.env.DB_NAME || 'pharmago_db';

  console.log(`Connecting to MySQL at ${host}:${port} as ${user}...`);

  // Step 1: Connect without database and create database if missing
  const rootConn = await mysql.createConnection({ host, user, password, port });
  await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
  await rootConn.end();

  // Step 2: Connect to the specific database with multipleStatements enabled
  const dbConn = await mysql.createConnection({
    host,
    user,
    password,
    port,
    database: dbName,
    multipleStatements: true
  });

  // Read and apply table.sql
  const tableSqlPath = path.join(__dirname, '../../table.sql');
  if (fs.existsSync(tableSqlPath)) {
    console.log(`Applying schema from ${tableSqlPath}...`);
    // Drop existing tables and views safely based on their actual type in information_schema
    const [existingObjects] = await dbConn.query(
      'SELECT TABLE_NAME, TABLE_TYPE FROM information_schema.TABLES WHERE TABLE_SCHEMA = ?',
      [dbName]
    );
    if (existingObjects.length > 0) {
      await dbConn.query('SET FOREIGN_KEY_CHECKS = 0;');
      for (const obj of existingObjects) {
        const safeName = obj.TABLE_NAME.replace(/`/g, '``');
        if (obj.TABLE_TYPE === 'VIEW') {
          await dbConn.query(`DROP VIEW IF EXISTS \`${safeName}\`;`);
        } else {
          await dbConn.query(`DROP TABLE IF EXISTS \`${safeName}\`;`);
        }
      }
      await dbConn.query('SET FOREIGN_KEY_CHECKS = 1;');
    }

    const sqlContent = fs.readFileSync(tableSqlPath, 'utf8');
    await dbConn.query(sqlContent);
    console.log('table.sql schema applied successfully.');
  }

  // Step 3: Seed initial categories (only id and name)
  const [categories] = await dbConn.query('SELECT COUNT(*) as cnt FROM categories');
  if (categories[0].cnt === 0) {
    console.log('Seeding initial categories...');
    await dbConn.query(`
      INSERT INTO categories (name) VALUES
      ('Prescription Medicines'),
      ('Over-The-Counter (OTC)'),
      ('Vitamins & Supplements'),
      ('Personal & Skin Care'),
      ('Baby & Child Health'),
      ('Medical Devices & First Aid')
    `);
  }

  // Step 4: Seed initial products (with bar_code_serial; removed generic_name, discount_price, package_size, strength, side_effects, comparison_notes)
  const [products] = await dbConn.query('SELECT COUNT(*) as cnt FROM products');
  if (products[0].cnt === 0) {
    console.log('Seeding initial catalog products...');
    await dbConn.query(`
      INSERT INTO products (category_id, name, bar_code_serial, brand, dosage_form, price, description, instructions, prescription_required, image_url) VALUES
      (2, 'Panadol Advance 500mg', 'BAR-PAN-500', 'GSK Consumer', 'Tablet', 4.50, 'Fast-acting relief for headache, muscular aches, fever, and minor body pains.', 'Take 1 to 2 tablets every 4 to 6 hours as needed. Do not exceed 8 tablets in 24 hours.', 0, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSg1gG0cSrYdEuirOu140P9SFMdP4e3afpftjW8qQodTVolmIBvyx3PoV5C&s=10'),
      (2, 'Advil Liqui-Gels 200mg', 'BAR-ADV-200', 'Pfizer Consumer', 'Liquid Gel Capsule', 6.25, 'Non-steroidal anti-inflammatory drug providing rapid target relief for inflammation, backache, and toothache.', 'Take 1 capsule with food every 6 hours. Drink a full glass of water.', 0, 'https://cloudinary.images-iherb.com/image/upload/f_auto,q_auto:eco/images/ail/ail16989/l/44.jpg'),
      (1, 'Augmentin 1g', 'BAR-AUG-1000', 'GlaxoSmithKline', 'Tablet', 18.50, 'Broad spectrum antibiotic indicated for bacterial infections of respiratory tract, ENT, and skin.', 'Take 1 tablet every 12 hours at the start of a meal as directed by your physician.', 1, 'https://media.zid.store/cdn-cgi/image/fit=scale-down,width=770,height=770/https://media.zid.store/56c63adb-b107-44ce-93c1-2d3f9b75f24e/67d81eaf-4dfa-471e-b1dd-da661a41ceaa.jpg'),
      (1, 'Lipitor 20mg', 'BAR-LIP-020', 'Viatris', 'Film-Coated Tablet', 24.00, 'Cholesterol-lowering medication (statin) to prevent cardiovascular events and manage lipid profile.', 'Take 1 tablet daily at bedtime, with or without food.', 1, 'https://www.alsultanpharmacy.com/cdn/shop/files/666983a25970e287fc676394_lipitor-20-mg-30-tabs-for-high-cholesterol.webp?v=1746971192&width=800'),
      (3, 'Centrum Multivitamin Adults 50+', 'BAR-CEN-050', 'Haleon', 'Coated Tablet', 15.00, 'Formulated with 24 key micronutrients to support bone health, eye health, and vitality for mature adults.', 'Take 1 tablet daily with a meal and plenty of water.', 0, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTgHhy0q7dqYIKQBHb_2fVCLkWdyYR2dkd-KIPvdhEo-g&s=10'),
      (3, 'Vitamin C 1000mg + Zinc Effervescent', 'BAR-VIT-1000', 'Redoxon', 'Effervescent Tablet', 5.75, 'Immune defense formula that dissolves into an invigorating orange-flavored drink.', 'Dissolve 1 tablet in 200ml cold water once daily.', 0, 'https://i0.wp.com/lifeplusmm.com/wp-content/uploads/2023/06/60114071.png?fit=511%2C421&ssl=1'),
      (4, 'La Roche-Posay Anthelios SPF50+', 'BAR-LRP-050', 'La Roche-Posay', 'Fluid', 22.00, 'Ultra-light daily sunscreen providing broad spectrum protection against UVA/UVB rays for sensitive skin.', 'Apply liberally 15 minutes before sun exposure. Reapply every 2 hours.', 0, 'https://myholdal.com/cdn/shop/files/Untitleddesign_16_61b5b918-8053-4d0d-81f9-de66919e94a6.png?v=1757398999'),
      (6, 'Omron M3 Automatic Blood Pressure Monitor', 'BAR-OMR-003', 'Omron Healthcare', 'Digital Device', 65.00, 'Clinically validated upper arm blood pressure monitor with easy high-blood-pressure indicator and irregular heartbeat detector.', 'Rest for 5 minutes before reading. Place cuff 2cm above elbow level.', 0, 'https://www.curelinehealthcare.com/cdn/shop/files/Omron-Bloodpressure-M3-Comfort-Afib-Box.png?v=1781949390&width=1000'),
      (2, 'Cetamol 500mg Generic', 'BAR-CET-500', 'Benta Pharma', 'Tablet', 1.80, 'Cost-effective generic paracetamol with equivalent bioequivalence.', '1 to 2 tablets every 4 to 6 hours as required.', 0, 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=60'),
      (1, 'Atorva 20mg Generic', 'BAR-ATO-020', 'Pharmaline', 'Tablet', 11.50, 'Bioequivalent generic atorvastatin lowering LDL cholesterol.', 'Take 1 tablet daily with or without food.', 1, 'https://images.unsplash.com/photo-1585435557343-3b092031a831?w=500&auto=format&fit=crop&q=60'),
      (1, 'Amoxicillin 500mg', 'BAR-AMX-500', 'Julphar', 'Capsule', 9.00, 'Penicillin-class broad-spectrum antibiotic for ear, throat, sinus, and urinary bacterial infections.', 'Take 1 capsule every 8 hours for 7 days. Complete full course. Avoid if allergic to penicillin.', 1, NULL),
      (1, 'Azithromycin 500mg', 'BAR-AZI-500', 'Sandoz', 'Tablet', 12.75, 'Macrolide antibiotic suitable for respiratory and skin infections, often used as a penicillin alternative.', 'Take 1 tablet once daily for 3 days as prescribed.', 1, NULL),
      (2, 'Ibuprofen 400mg', 'BAR-IBU-400', 'Brufen', 'Tablet', 4.20, 'NSAID pain reliever and anti-inflammatory for fever, dental pain, arthritis, and muscle sprains.', 'Take 1 tablet after food every 8 hours. Avoid in stomach ulcers, kidney disease, pregnancy, or uncontrolled high blood pressure.', 0, NULL),
      (2, 'Aspirin 100mg Cardio', 'BAR-ASP-100', 'Bayer', 'Enteric Tablet', 3.90, 'Low-dose antiplatelet aspirin for cardiovascular protection and blood clot prevention.', 'Take 1 tablet daily after lunch. Avoid in bleeding disorders, stomach ulcers, asthma triggered by NSAIDs, or children under 16.', 0, NULL),
      (1, 'Amlodipine 5mg', 'BAR-AML-005', 'Pfizer', 'Tablet', 10.50, 'Calcium channel blocker for high blood pressure (hypertension) and angina management.', 'Take 1 tablet once daily at the same time each day. Monitor blood pressure regularly.', 1, NULL),
      (1, 'Lisinopril 10mg', 'BAR-LIS-010', 'AstraZeneca', 'Tablet', 11.00, 'ACE inhibitor prescribed to lower high blood pressure and protect heart and kidney function.', 'Take 1 tablet once daily. Avoid during pregnancy. Monitor blood pressure.', 1, NULL),
      (1, 'Losartan 50mg', 'BAR-LOS-050', 'MSD', 'Film-Coated Tablet', 13.50, 'Angiotensin receptor blocker (ARB) for hypertension and diabetic kidney protection.', 'Take 1 tablet once daily with or without food. Avoid in pregnancy.', 1, NULL),
      (1, 'Metformin 500mg', 'BAR-MET-500', 'Merck', 'Tablet', 7.50, 'First-line oral medication for type 2 diabetes and blood sugar control.', 'Take 1 tablet with meals once or twice daily as directed by your doctor. Avoid in severe kidney disease.', 1, NULL),
      (2, 'Omeprazole 20mg', 'BAR-OME-020', 'AstraZeneca', 'Gastro-Resistant Capsule', 8.40, 'Proton pump inhibitor (PPI) for acid reflux, heartburn, gastritis, and stomach ulcer protection.', 'Take 1 capsule 30 minutes before breakfast daily.', 0, NULL),
      (2, 'Cetirizine 10mg', 'BAR-CET-010', 'UCB Pharma', 'Tablet', 4.00, 'Non-drowsy second-generation antihistamine for seasonal allergies, sneezing, and hives.', 'Take 1 tablet once daily, preferably in the evening.', 0, NULL),
      (2, 'Salbutamol 100mcg Inhaler', 'BAR-SAL-100', 'GSK', 'Metered Dose Inhaler', 9.80, 'Fast-acting bronchodilator reliever inhaler for asthma and shortness of breath.', 'Inhale 1 to 2 puffs as needed for wheezing or shortness of breath.', 1, NULL),
      (3, 'Vitamin D3 1000 IU', 'BAR-VD3-1000', 'Now Foods', 'Softgel', 11.00, 'Supports bone density, calcium absorption, and immune system health.', 'Take 1 softgel daily with a fat-containing meal.', 0, NULL),
      (3, 'Iron + Folic Acid Complex', 'BAR-IRN-065', 'Vitabiotics', 'Capsule', 9.25, 'Gentle iron and folic acid supplement for anemia, fatigue, and prenatal nutritional support.', 'Take 1 capsule daily on an empty stomach or with vitamin C juice.', 0, NULL),
      (5, 'Kids Paracetamol Oral Suspension 120mg/5ml', 'BAR-KPA-120', 'GSK Consumer', 'Oral Syrup', 5.25, 'Sugar-free pediatric fever and pain relief suspension for infants and children.', 'Dose according to child weight every 4 to 6 hours. Do not exceed 4 doses in 24 hours.', 0, NULL)
    `);
  }

  // Step 5: Seed user, pharmacist, and patient
  const defaultPassHash = await bcrypt.hash('123456', 10);

  // 1. Pharmacist account in user & pharmacist table
  const [pharmaUser] = await dbConn.query('SELECT id FROM `user` WHERE email = ?', ['pharma@gmail.com']);
  let adminUserId;
  if (pharmaUser.length === 0) {
    console.log('Seeding Pharmacist user in user & pharmacist table...');
    const [res] = await dbConn.query(
      `INSERT INTO \`user\` (email, password, phone, role) VALUES ('pharma@gmail.com', ?, '+961 1 200 300', 'admin')`,
      [defaultPassHash]
    );
    adminUserId = res.insertId;
    await dbConn.query(
      `INSERT INTO pharmacist (user_id, full_name, certificates, is_active) VALUES (?, 'PharmaGo Chief Pharmacist', 'PharmD, Licensed Clinical Pharmacist #9842', 1)`,
      [adminUserId]
    );
  } else {
    adminUserId = pharmaUser[0].id;
  }

  // 2. Patient account in user & patient table
  const [custUser] = await dbConn.query('SELECT id FROM `user` WHERE email = ?', ['zahraa@gmail.com']);
  let zahraaUserId;
  if (custUser.length === 0) {
    console.log('Seeding Patient user in user & patient table...');
    const [res] = await dbConn.query(
      `INSERT INTO \`user\` (email, password, phone, role) VALUES ('zahraa@gmail.com', ?, '+961 70 123 456', 'customer')`,
      [defaultPassHash]
    );
    zahraaUserId = res.insertId;
    await dbConn.query(
      `INSERT INTO patient (user_id, full_name, date_of_birth, gender, blood_group, health_notes, is_active)
       VALUES (?, 'Zahraa Farhat', '2002-05-14', 'Female', 'O+', 'Prefers evening delivery to Beirut address.', 1)`,
      [zahraaUserId]
    );
  } else {
    zahraaUserId = custUser[0].id;
  }

  // Step 6: Seed orders & relation contains
  const [existingOrders] = await dbConn.query('SELECT id FROM orders WHERE user_id = ?', [zahraaUserId]);
  if (existingOrders.length === 0) {
    console.log('Seeding orders and relation contains for Zahraa Farhat...');
    // Order 1: Delivered
    const [order1] = await dbConn.query(
      `INSERT INTO orders (user_id, discount_amount, payment_status, order_status, shipping_address, contact_phone, order_notes)
       VALUES (?, 0.00, 'paid', 'Delivered', 'Hamra Street, Building 14, 3rd Floor, Beirut', '+961 70 123 456', 'Please call upon arrival.')`,
      [zahraaUserId]
    );
    await dbConn.query(
      `INSERT INTO \`contains\` (order_id, product_id, quantity, unit_price, frequency, date) VALUES
       (?, 1, 2, 4.50, 'Twice daily as needed', CURDATE()),
       (?, 6, 1, 5.75, 'Once daily in the morning', CURDATE())`,
      [order1.insertId, order1.insertId]
    );

    // Order 2: Approved
    const [order2] = await dbConn.query(
      `INSERT INTO orders (user_id, discount_amount, payment_status, order_status, shipping_address, contact_phone, order_notes)
       VALUES (?, 0.00, 'paid', 'Approved', 'Hamra Street, Building 14, 3rd Floor, Beirut', '+961 70 123 456', 'Prescription verified.')`,
      [zahraaUserId]
    );
    await dbConn.query(
      `INSERT INTO \`contains\` (order_id, product_id, quantity, unit_price, frequency, date) VALUES
       (?, 4, 1, 24.00, 'Once daily at bedtime', CURDATE()),
       (?, 7, 1, 22.00, 'Daily before sun exposure', CURDATE())`,
      [order2.insertId, order2.insertId]
    );
  }

  // Step 7: Seed health assessments (with date; removed risk_level, recommendations, assessment_type, systolic_bp, blood_glucose_mg_dl)
  const [assessments] = await dbConn.query('SELECT id FROM health_assessments WHERE user_id = ?', [zahraaUserId]);
  if (assessments.length === 0) {
    console.log('Seeding health assessments...');
    await dbConn.query(
      `INSERT INTO health_assessments (user_id, height_cm, weight_kg, diastolic_bp, risk_score, date)
       VALUES (?, 165.00, 60.00, 76, 1, CURDATE())`,
      [zahraaUserId]
    );
  }

  // Step 8: Seed refill reminders (removed medication_name, days_supply, quantity_remaining)
  const [refills] = await dbConn.query('SELECT id FROM refill_reminders WHERE user_id = ?', [zahraaUserId]);
  if (refills.length === 0) {
    console.log('Seeding refill reminders...');
    await dbConn.query(
      `INSERT INTO refill_reminders (user_id, product_id, dosage, frequency, reminder_time, next_refill_date, status, notification_notes)
       VALUES
       (?, 6, '1 Effervescent Tablet', 'Daily', '09:00:00', DATE_ADD(CURDATE(), INTERVAL 5 DAY), 'active', 'Take after breakfast dissolved in 200ml water.'),
       (?, 5, '1 Coated Tablet', 'Daily', '13:00:00', DATE_ADD(CURDATE(), INTERVAL 10 DAY), 'active', 'Take daily with lunch.')`,
      [zahraaUserId, zahraaUserId]
    );
  }

  // Step 9: Seed consultations (removed sender_name, sender_email, sender_phone)
  const [consults] = await dbConn.query('SELECT id FROM consultations WHERE user_id = ?', [zahraaUserId]);
  if (consults.length === 0) {
    console.log('Seeding consultations...');
    await dbConn.query(
      `INSERT INTO consultations (type, user_id, pharmacist_id, subject, question, urgency, status, pharmacist_reply, replied_at)
       VALUES
       ('consultation', ?, ?, 'Best time to take Vitamin C + Zinc with meals?', 'Hello Doctor, I take an effervescent Vitamin C + Zinc tablet every morning. Does it help if I take it alongside my morning meal?', 'Low', 'Answered', 'Hello Zahraa! Taking Vitamin C with your morning meal enhances the absorption of dietary nutrients while minimizing stomach sensitivity.', NOW()),
       ('consultation', ?, NULL, 'Sunscreen recommendation under makeup for sensitive skin', 'Is La Roche-Posay Anthelios SPF50+ Fluid suitable for daily wear under makeup without clogging pores?', 'Medium', 'Open', NULL, NULL),
       ('inquiry', ?, ?, 'Specialized Compounding Inquiries', 'Do you prepare pediatric customized oral suspensions?', 'Low', 'Answered', 'Yes, our central pharmacy provides full pharmaceutical compounding services upon prescription submission.', NOW())`,
      [zahraaUserId, adminUserId, zahraaUserId, zahraaUserId, adminUserId]
    );
  }

  await dbConn.end();
  console.log('Database initialization completed successfully according to updated schema.');
}

// Auto-run if executed directly via node src/initDb.js
if (process.argv[1] && process.argv[1].endsWith('initDb.js')) {
  initializeDatabase().catch(err => {
    console.error('Initialization error:', err);
    process.exit(1);
  });
}
