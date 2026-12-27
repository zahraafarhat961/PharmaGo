import { query } from '../../config/db.js';

// Get all refill reminders for logged-in user
export const getMyRefillReminders = async (req, res) => {
  try {
    const userId = req.user.id;
    const reminders = await query(
      `SELECT rr.*,
              COALESCE(p.name, 'Prescribed Medicine') as medication_name,
              p.image_url as prod_image
       FROM refill_reminders rr
       LEFT JOIN products p ON rr.product_id = p.id
       WHERE rr.user_id = ?
       ORDER BY rr.next_refill_date ASC`,
      [userId]
    );

    res.json({ success: true, count: reminders.length, data: reminders });
  } catch (error) {
    console.error('Error fetching refill reminders:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch refill reminders.' });
  }
};

// Create a new refill reminder (removed medication_name, days_supply, quantity_remaining)
export const createRefillReminder = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      product_id,
      dosage,
      frequency,
      reminder_time,
      next_refill_date,
      notification_notes
    } = req.body;

    if (!dosage || !frequency || !reminder_time) {
      return res.status(400).json({ success: false, message: 'Please provide dosage, frequency, and reminder time.' });
    }

    let computedNextRefillDate = next_refill_date;
    if (!computedNextRefillDate) {
      const today = new Date();
      today.setDate(today.getDate() + 30);
      computedNextRefillDate = today.toISOString().split('T')[0];
    }

    const result = await query(
      `INSERT INTO refill_reminders
       (user_id, product_id, dosage, frequency, reminder_time, next_refill_date, status, notification_notes)
       VALUES (?, ?, ?, ?, ?, ?, 'active', ?)`,
      [
        userId,
        product_id || null,
        dosage.trim(),
        frequency,
        reminder_time,
        computedNextRefillDate,
        notification_notes || null
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Refill reminder scheduled successfully!',
      reminder_id: result.insertId,
      next_refill_date: computedNextRefillDate
    });
  } catch (error) {
    console.error('Error creating refill reminder:', error);
    res.status(500).json({ success: false, message: 'Failed to save refill reminder.' });
  }
};

// Update refill reminder
export const updateRefillReminder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { status, dosage, frequency, reminder_time, next_refill_date, notification_notes } = req.body;

    await query(
      `UPDATE refill_reminders SET
       status = COALESCE(?, status),
       dosage = COALESCE(?, dosage),
       frequency = COALESCE(?, frequency),
       reminder_time = COALESCE(?, reminder_time),
       next_refill_date = COALESCE(?, next_refill_date),
       notification_notes = COALESCE(?, notification_notes)
       WHERE id = ? AND user_id = ?`,
      [status, dosage, frequency, reminder_time, next_refill_date, notification_notes, id, userId]
    );

    res.json({ success: true, message: 'Refill reminder updated successfully.' });
  } catch (error) {
    console.error('Error updating refill reminder:', error);
    res.status(500).json({ success: false, message: 'Failed to update refill reminder.' });
  }
};

// Delete refill reminder
export const deleteRefillReminder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    await query('DELETE FROM refill_reminders WHERE id = ? AND user_id = ?', [id, userId]);
    res.json({ success: true, message: 'Refill reminder deleted successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete refill reminder.' });
  }
};
