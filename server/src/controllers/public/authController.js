import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../../config/db.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../../.env') });

const JWT_SECRET = process.env.JWT_SECRET || 'pharmago_secret_key_2026';

// Sign Up / Register (creates a user in `user` and a linked patient record)
export const register = async (req, res) => {
  try {
    const { full_name, email, password, phone } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide full name, email, and password.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if email exists in `user`
    const existingUser = await query('SELECT id FROM `user` WHERE email = ?', [cleanEmail]);
    if (existingUser.length > 0) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Insert into `user`
    const assignedRole = 'customer';
    const insertUserResult = await query(
      'INSERT INTO `user` (email, password, phone, role) VALUES (?, ?, ?, ?)',
      [cleanEmail, password_hash, phone || null, assignedRole]
    );

    const userId = insertUserResult.insertId;

    // Link to patient table
    await query(
      'INSERT INTO patient (user_id, full_name, is_active) VALUES (?, ?, 1)',
      [userId, full_name.trim()]
    );

    // Generate JWT
    const token = jwt.sign(
      { id: userId, email: cleanEmail, role: assignedRole, full_name: full_name.trim(), user_type: 'patient' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: {
        id: userId,
        full_name: full_name.trim(),
        email: cleanEmail,
        phone: phone || null,
        role: assignedRole,
        user_type: 'patient'
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Registration failed due to server error.' });
  }
};

// Login: checks `user`, then retrieves role and linked patient or pharmacist record
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide both email and password.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    const users = await query('SELECT * FROM `user` WHERE email = ?', [cleanEmail]);
    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const userType = (user.role === 'admin' || user.role === 'pharmacist') ? 'pharmacist' : 'patient';
    let profile = null;

    if (userType === 'pharmacist') {
      const pharmacists = await query('SELECT * FROM pharmacist WHERE user_id = ?', [user.id]);
      if (pharmacists.length > 0) profile = pharmacists[0];
    } else {
      const patients = await query('SELECT * FROM patient WHERE user_id = ?', [user.id]);
      if (patients.length > 0) profile = patients[0];
    }

    if (profile && profile.is_active === 0) {
      return res.status(403).json({ success: false, message: 'This account has been deactivated. Contact support.' });
    }

    const fullName = profile ? profile.full_name : user.email.split('@')[0];

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, full_name: fullName, user_type: userType },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        full_name: fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        user_type: userType
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Login failed due to server error.' });
  }
};

// Get Current Logged In User
export const getMe = async (req, res) => {
  try {
    const userId = req.user.id;
    const users = await query('SELECT id, email, phone, role FROM `user` WHERE id = ?', [userId]);
    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const user = users[0];
    const userType = (user.role === 'admin' || user.role === 'pharmacist') ? 'pharmacist' : 'patient';
    let fullName = user.email.split('@')[0];
    let extra = {};

    if (userType === 'pharmacist') {
      const pharmacists = await query('SELECT full_name, certificates FROM pharmacist WHERE user_id = ?', [userId]);
      if (pharmacists.length > 0) {
        fullName = pharmacists[0].full_name;
        extra = { certificates: pharmacists[0].certificates };
      }
    } else {
      const patients = await query('SELECT full_name, date_of_birth, gender, blood_group, health_notes FROM patient WHERE user_id = ?', [userId]);
      if (patients.length > 0) {
        fullName = patients[0].full_name;
        extra = {
          date_of_birth: patients[0].date_of_birth,
          gender: patients[0].gender,
          blood_group: patients[0].blood_group,
          health_notes: patients[0].health_notes
        };
      }
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        full_name: fullName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        user_type: userType,
        ...extra
      }
    });
  } catch (error) {
    console.error('Error fetching current user:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch user profile.' });
  }
};
