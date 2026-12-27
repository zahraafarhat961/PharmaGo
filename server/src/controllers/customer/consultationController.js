import { query } from '../../config/db.js';

// Get all consultations for current user
export const getMyConsultations = async (req, res) => {
  try {
    const userId = req.user.id;
    const list = await query(
      `SELECT c.*, ph.full_name as pharmacist_name
       FROM consultations c
       LEFT JOIN \`user\` u ON c.pharmacist_id = u.id
       LEFT JOIN pharmacist ph ON u.id = ph.user_id
       WHERE c.user_id = ?
       ORDER BY c.id DESC`,
      [userId]
    );

    res.json({ success: true, count: list.length, data: list });
  } catch (error) {
    console.error('Error fetching consultations:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch consultations.' });
  }
};

// Submit a new consultation question (removed sender_name, sender_email, sender_phone)
export const submitConsultation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { subject, question, urgency } = req.body;

    if (!subject || !question) {
      return res.status(400).json({ success: false, message: 'Please provide a subject and details of your medical question.' });
    }

    const result = await query(
      `INSERT INTO consultations (type, user_id, subject, question, urgency, status)
       VALUES ('consultation', ?, ?, ?, ?, 'Open')`,
      [userId, subject.trim(), question.trim(), urgency || 'Medium']
    );

    res.status(201).json({
      success: true,
      message: 'Your question has been sent to our licensed clinical pharmacists. You will receive an answer shortly.',
      consultation_id: result.insertId
    });
  } catch (error) {
    console.error('Error submitting consultation:', error);
    res.status(500).json({ success: false, message: 'Failed to submit consultation.' });
  }
};

// Get single consultation details
export const getConsultationById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const list = await query(
      `SELECT c.*, ph.full_name as pharmacist_name, u.email as pharmacist_email
       FROM consultations c
       LEFT JOIN \`user\` u ON c.pharmacist_id = u.id
       LEFT JOIN pharmacist ph ON u.id = ph.user_id
       WHERE c.id = ? AND c.user_id = ?`,
      [id, userId]
    );

    if (list.length === 0) {
      return res.status(404).json({ success: false, message: 'Consultation record not found.' });
    }

    res.json({ success: true, data: list[0] });
  } catch (error) {
    console.error('Error fetching consultation details:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch consultation details.' });
  }
};
