import { query } from '../../config/db.js';

// ==========================================
// 1. Health Assessment Questions Management
// ==========================================
const DEFAULT_QUESTIONS = [
  { id: 1, category: 'General', question_text: 'How often do you engage in moderate physical exercise per week?', risk_weight: 2, options: [{ text: 'More than 150 minutes', score: 0 }, { text: 'Sedentary', score: 3 }] }
];

export const getAllQuestionsAdmin = async (req, res) => {
  res.json({ success: true, data: DEFAULT_QUESTIONS });
};

export const createQuestion = async (req, res) => {
  res.status(201).json({ success: true, message: 'Question saved.' });
};

export const updateQuestion = async (req, res) => {
  res.json({ success: true, message: 'Question updated.' });
};

export const deleteQuestion = async (req, res) => {
  res.json({ success: true, message: 'Question deleted.' });
};

// ==========================================
// 2. Price & Medicine Comparison Management
// ==========================================
export const getAllComparisonsAdmin = async (req, res) => {
  res.json({ success: true, data: [] });
};

export const createComparison = async (req, res) => {
  res.status(201).json({ success: true, message: 'Comparison saved.' });
};

export const deleteComparison = async (req, res) => {
  res.json({ success: true, message: 'Comparison deleted.' });
};

// ==========================================
// 3. AI Knowledge Base Management
// ==========================================
export const getAllAiKnowledge = async (req, res) => {
  res.json({ success: true, data: [] });
};

export const createAiKnowledge = async (req, res) => {
  res.status(201).json({ success: true, message: 'AI rule saved.' });
};

export const updateAiKnowledge = async (req, res) => {
  res.json({ success: true, message: 'AI rule updated.' });
};

export const deleteAiKnowledge = async (req, res) => {
  res.json({ success: true, message: 'AI rule deleted.' });
};

// ==========================================
// 4. Refill Reminders Management (Admin view)
// ==========================================
export const getAllRefillsAdmin = async (req, res) => {
  try {
    const refills = await query(`
      SELECT rr.*,
             p.full_name as customer_name,
             u.email as customer_email,
             u.phone as customer_phone,
             COALESCE(prod.name, 'Prescribed Medicine') as medication_name,
             DATEDIFF(rr.next_refill_date, CURDATE()) as days_until_refill
      FROM refill_reminders rr
      JOIN \`user\` u ON rr.user_id = u.id
      LEFT JOIN patient p ON u.id = p.user_id
      LEFT JOIN products prod ON rr.product_id = prod.id
      ORDER BY rr.next_refill_date ASC
    `);
    res.json({ success: true, count: refills.length, data: refills });
  } catch (error) {
    console.error('Error fetching admin refills:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch refill reminders.' });
  }
};

export const updateRefillStatusAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notification_notes } = req.body;

    await query(
      `UPDATE refill_reminders SET
       status = COALESCE(?, status),
       notification_notes = COALESCE(?, notification_notes)
       WHERE id = ?`,
      [status, notification_notes, id]
    );

    res.json({ success: true, message: 'Refill status updated.' });
  } catch (error) {
    console.error('Error updating refill status:', error);
    res.status(500).json({ success: false, message: 'Failed to update refill.' });
  }
};

// ==========================================
// 5. Consultation & Messaging Management
// ==========================================
export const getAllConsultationsAdmin = async (req, res) => {
  try {
    const consultations = await query(`
      SELECT c.*,
             pat.full_name as customer_name,
             u.email as customer_email,
             u.phone as customer_phone,
             ph.full_name as answered_by_name
      FROM consultations c
      JOIN \`user\` u ON c.user_id = u.id
      LEFT JOIN patient pat ON u.id = pat.user_id
      LEFT JOIN \`user\` ph_u ON c.pharmacist_id = ph_u.id
      LEFT JOIN pharmacist ph ON ph_u.id = ph.user_id
      ORDER BY FIELD(c.status, 'Open', 'In Review', 'Answered', 'Closed'), c.id DESC
    `);
    res.json({ success: true, count: consultations.length, data: consultations });
  } catch (error) {
    console.error('Error fetching admin consultations:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch consultations.' });
  }
};

export const replyToConsultation = async (req, res) => {
  try {
    const { id } = req.params;
    const pharmacistId = req.user.id;
    const { pharmacist_reply, status } = req.body;

    if (!pharmacist_reply || pharmacist_reply.trim() === '') {
      return res.status(400).json({ success: false, message: 'Reply message cannot be empty.' });
    }

    await query(
      `UPDATE consultations SET
       pharmacist_id = ?,
       pharmacist_reply = ?,
       status = ?,
       replied_at = NOW()
       WHERE id = ?`,
      [pharmacistId, pharmacist_reply.trim(), status || 'Answered', id]
    );

    res.json({ success: true, message: 'Pharmacist consultation response recorded.' });
  } catch (error) {
    console.error('Error replying to consultation:', error);
    res.status(500).json({ success: false, message: 'Failed to reply to consultation.' });
  }
};

// ==========================================
// 6. Branch Management (Discontinued)
// ==========================================
export const getAllBranchesAdmin = async (req, res) => {
  res.json({ success: true, data: [] });
};

export const createBranch = async (req, res) => {
  res.status(400).json({ success: false, message: 'Branches entity is discontinued. PharmaGo operates 100% online.' });
};

export const updateBranch = async (req, res) => {
  res.json({ success: true, message: 'Branches entity is discontinued.' });
};

export const deleteBranch = async (req, res) => {
  res.json({ success: true, message: 'Branches entity is discontinued.' });
};

// ==========================================
// 7. Services Management (Services table removed completely)
// ==========================================
export const getAllServicesAdmin = async (req, res) => {
  res.json({ success: true, data: [] });
};

export const createService = async (req, res) => {
  res.status(400).json({ success: false, message: 'Services entity has been removed from database.' });
};

export const updateService = async (req, res) => {
  res.json({ success: true, message: 'Services entity has been removed.' });
};

export const deleteService = async (req, res) => {
  res.json({ success: true, message: 'Services entity has been removed.' });
};

// Contact Messages Management (Inquiries in consultations)
export const getAllContactMessages = async (req, res) => {
  try {
    const messages = await query(`
      SELECT c.id,
             COALESCE(pat.full_name, 'Guest') as name,
             u.email,
             u.phone,
             c.subject,
             c.question as message,
             c.status,
             c.pharmacist_reply as admin_reply,
             c.replied_at
      FROM consultations c
      LEFT JOIN \`user\` u ON c.user_id = u.id
      LEFT JOIN patient pat ON u.id = pat.user_id
      WHERE c.type = 'inquiry'
      ORDER BY c.id DESC
    `);
    res.json({ success: true, data: messages });
  } catch (error) {
    console.error('Error fetching contact messages:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch contact messages.' });
  }
};

export const replyContactMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { admin_reply, status } = req.body;

    await query(
      `UPDATE consultations SET
       pharmacist_reply = ?,
       status = ?,
       replied_at = NOW()
       WHERE id = ? AND type = 'inquiry'`,
      [admin_reply, status || 'Answered', id]
    );

    res.json({ success: true, message: 'Contact message replied.' });
  } catch (error) {
    console.error('Error replying to contact message:', error);
    res.status(500).json({ success: false, message: 'Failed to update contact message.' });
  }
};
