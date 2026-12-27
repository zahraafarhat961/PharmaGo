import { query } from '../../config/db.js';
import { syncProfileProductLocks } from '../../utils/clinicalSafety.js';

// Get customer profile + health profile (`user` + patient)
export const getCustomerProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const patients = await query(
      `SELECT u.id, p.full_name, u.email, u.phone, u.role,
              p.date_of_birth, p.gender, p.blood_group,
              p.health_notes AS notes
       FROM \`user\` u
       LEFT JOIN patient p ON u.id = p.user_id
       WHERE u.id = ?`,
      [userId]
    );

    if (patients.length === 0) {
      return res.status(404).json({ success: false, message: 'Patient not found.' });
    }

    res.json({ success: true, data: patients[0] });
  } catch (error) {
    console.error('Error fetching customer profile:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve profile.' });
  }
};

// Update profile and medical info
export const updateCustomerProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      full_name,
      phone,
      date_of_birth,
      gender,
      blood_group,
      notes
    } = req.body;

    // Update phone in `user`
    if (phone !== undefined) {
      await query('UPDATE `user` SET phone = ? WHERE id = ?', [phone || null, userId]);
    }

    // Update or insert into patient table
    const existingPatient = await query('SELECT id FROM patient WHERE user_id = ?', [userId]);
    if (existingPatient.length > 0) {
      await query(
        `UPDATE patient SET
           full_name = COALESCE(NULLIF(?, ''), full_name),
           date_of_birth = ?,
           gender = ?,
           blood_group = ?,
           health_notes = ?
         WHERE user_id = ?`,
        [
          full_name ? full_name.trim() : null,
          date_of_birth || null,
          gender || null,
          blood_group || null,
          notes || null,
          userId
        ]
      );
    } else {
      await query(
        `INSERT INTO patient (user_id, full_name, date_of_birth, gender, blood_group, health_notes)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          userId,
          full_name ? full_name.trim() : 'Patient',
          date_of_birth || null,
          gender || null,
          blood_group || null,
          notes || null
        ]
      );
    }

    const lockedProducts = await syncProfileProductLocks(userId);

    res.json({
      success: true,
      message: 'Profile and health records updated successfully!',
      locked_products: lockedProducts
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ success: false, message: 'Failed to update health profile.' });
  }
};

// Customer Dashboard Overview
export const getCustomerDashboardSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    // Recent orders with computed total amount from relation contains
    const orders = await query(
      `SELECT o.*,
              COALESCE(SUM(c.quantity * c.unit_price), 0) as total_amount,
              COALESCE(SUM(c.quantity * c.unit_price), 0) - o.discount_amount as net_amount,
              COUNT(c.id) as item_count
       FROM orders o
       LEFT JOIN \`contains\` c ON o.id = c.order_id
       WHERE o.user_id = ?
       GROUP BY o.id
       ORDER BY o.id DESC
       LIMIT 5`,
      [userId]
    );

    // Active refills with product name
    const refills = await query(
      `SELECT rr.*, COALESCE(p.name, 'Prescribed Medication') as medication_name
       FROM refill_reminders rr
       LEFT JOIN products p ON rr.product_id = p.id
       WHERE rr.user_id = ? AND rr.status = 'active'
       ORDER BY rr.next_refill_date ASC
       LIMIT 5`,
      [userId]
    );

    // Latest health assessment
    const latestAssessment = await query(
      `SELECT * FROM health_assessments WHERE user_id = ? ORDER BY id DESC LIMIT 1`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        recent_orders: orders,
        active_refills: refills,
        latest_assessment: latestAssessment.length > 0 ? latestAssessment[0] : null
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard summary:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve dashboard summary.' });
  }
};
