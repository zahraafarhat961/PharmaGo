import { query } from '../../config/db.js';

// Get list of all patients/customers (joined `user` + patient)
export const getAllCustomers = async (req, res) => {
  try {
    const { search } = req.query;

    let sql = `
      SELECT
        u.id, p.full_name, u.email, u.phone, u.role, p.is_active,
        COUNT(DISTINCT o.id) as order_count,
        COALESCE(SUM(c.quantity * c.unit_price), 0) as total_spent,
        p.blood_group, p.date_of_birth, p.gender, p.health_notes
      FROM \`user\` u
      LEFT JOIN patient p ON u.id = p.user_id
      LEFT JOIN orders o ON u.id = o.user_id
      LEFT JOIN \`contains\` c ON o.id = c.order_id
      WHERE u.role = 'customer'
    `;
    const params = [];

    if (search) {
      sql += ' AND (p.full_name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    sql += ' GROUP BY u.id ORDER BY u.id DESC';

    const customers = await query(sql, params);
    res.json({ success: true, count: customers.length, data: customers });
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch customers.' });
  }
};

// Get single customer complete profile & orders & health assessments
export const getCustomerDetailsAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const customers = await query(
      `SELECT u.id, p.full_name, u.email, u.phone, u.role, p.is_active,
              p.date_of_birth, p.gender, p.blood_group, p.health_notes as notes
       FROM \`user\` u
       LEFT JOIN patient p ON u.id = p.user_id
       WHERE u.id = ? AND u.role = 'customer'`,
      [id]
    );

    if (customers.length === 0) {
      return res.status(404).json({ success: false, message: 'Customer not found.' });
    }

    const orders = await query(`
      SELECT o.*,
             COALESCE(SUM(c.quantity * c.unit_price), 0) as total_amount,
             COALESCE(SUM(c.quantity * c.unit_price), 0) - o.discount_amount as net_amount
      FROM orders o
      LEFT JOIN \`contains\` c ON o.id = c.order_id
      WHERE o.user_id = ?
      GROUP BY o.id
      ORDER BY o.id DESC
    `, [id]);

    const assessments = await query('SELECT * FROM health_assessments WHERE user_id = ? ORDER BY id DESC', [id]);
    const refills = await query(`
      SELECT rr.*, COALESCE(p.name, 'Prescribed Medicine') as medication_name
      FROM refill_reminders rr
      LEFT JOIN products p ON rr.product_id = p.id
      WHERE rr.user_id = ?
      ORDER BY rr.id DESC
    `, [id]);
    const consultations = await query('SELECT * FROM consultations WHERE user_id = ? ORDER BY id DESC', [id]);

    res.json({
      success: true,
      data: {
        customer: customers[0],
        orders,
        assessments,
        refills,
        consultations
      }
    });
  } catch (error) {
    console.error('Error fetching customer details:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch customer profile details.' });
  }
};

// Toggle customer active status
export const toggleCustomerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    await query('UPDATE patient SET is_active = ? WHERE user_id = ?', [is_active ? 1 : 0, id]);
    res.json({ success: true, message: `Customer status updated.` });
  } catch (error) {
    console.error('Error updating customer status:', error);
    res.status(500).json({ success: false, message: 'Failed to update customer status.' });
  }
};
