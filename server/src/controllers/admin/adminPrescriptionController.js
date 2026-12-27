import { query } from '../../config/db.js';

// Get orders containing prescription medicines for pharmacist review
export const getAllPrescriptions = async (req, res) => {
  try {
    const { status } = req.query;

    let sql = `
      SELECT o.id as order_id, o.order_status as status,
             o.discount_amount, o.order_notes,
             COALESCE(SUM(c.quantity * c.unit_price), 0) - o.discount_amount as net_amount,
             p.full_name as customer_name, u.email as customer_email, u.phone as customer_phone,
             c.id, c.quantity, c.unit_price, c.frequency, c.date,
             pr.name as product_name, pr.bar_code_serial, pr.brand
      FROM orders o
      JOIN \`user\` u ON o.user_id = u.id
      LEFT JOIN patient p ON u.id = p.user_id
      JOIN \`contains\` c ON o.id = c.order_id
      JOIN products pr ON c.product_id = pr.id
      WHERE pr.prescription_required = 1
    `;
    const params = [];

    if (status) {
      sql += ' AND o.order_status = ?';
      params.push(status);
    }

    sql += ' GROUP BY c.id ORDER BY o.id DESC';

    const prescriptions = await query(sql, params);
    res.json({ success: true, count: prescriptions.length, data: prescriptions });
  } catch (error) {
    console.error('Error fetching prescriptions:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch prescriptions.' });
  }
};

// Review prescription order
export const reviewPrescription = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, pharmacist_notes } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be Approved or Rejected.' });
    }

    const newOrderStatus = status === 'Approved' ? 'Approved' : 'Cancelled';
    await query(
      `UPDATE orders SET
       order_status = ?,
       order_notes = COALESCE(?, order_notes)
       WHERE id = ?`,
      [newOrderStatus, pharmacist_notes || null, id]
    );

    res.json({ success: true, message: `Prescription verification marked as ${status}.` });
  } catch (error) {
    console.error('Error reviewing prescription:', error);
    res.status(500).json({ success: false, message: 'Failed to submit prescription review.' });
  }
};
