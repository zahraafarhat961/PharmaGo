import { query } from '../../config/db.js';

// Get all orders with filter by status
export const getAllOrdersAdmin = async (req, res) => {
  try {
    const { status, search } = req.query;

    let sql = `
      SELECT o.*,
             p.full_name as customer_name,
             u.email as customer_email,
             u.phone as customer_phone,
             COUNT(c.id) as item_count,
             COALESCE(SUM(c.quantity * c.unit_price), 0) as total_amount,
             COALESCE(SUM(c.quantity * c.unit_price), 0) - o.discount_amount as net_amount
      FROM orders o
      JOIN \`user\` u ON o.user_id = u.id
      LEFT JOIN patient p ON u.id = p.user_id
      LEFT JOIN \`contains\` c ON o.id = c.order_id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      sql += ' AND o.order_status = ?';
      params.push(status);
    }

    if (search) {
      sql += ' AND (CAST(o.id AS CHAR) LIKE ? OR p.full_name LIKE ? OR u.email LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    sql += ' GROUP BY o.id ORDER BY o.id DESC';

    const orders = await query(sql, params);
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    console.error('Error fetching admin orders:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch orders.' });
  }
};

// Get single order complete details for admin/pharmacist
export const getAdminOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const orders = await query(`
      SELECT o.*,
             p.full_name as customer_name,
             u.email as customer_email,
             u.phone as customer_phone,
             COALESCE(SUM(c.quantity * c.unit_price), 0) as total_amount,
             COALESCE(SUM(c.quantity * c.unit_price), 0) - o.discount_amount as net_amount
      FROM orders o
      JOIN \`user\` u ON o.user_id = u.id
      LEFT JOIN patient p ON u.id = p.user_id
      LEFT JOIN \`contains\` c ON o.id = c.order_id
      WHERE o.id = ?
      GROUP BY o.id
    `, [id]);

    if (orders.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const items = await query(`
      SELECT c.*,
             (c.quantity * c.unit_price) as total_price,
             p.name as product_name, p.bar_code_serial, p.brand, p.dosage_form, p.prescription_required, p.image_url
      FROM \`contains\` c
      JOIN products p ON c.product_id = p.id
      WHERE c.order_id = ?
    `, [id]);

    res.json({
      success: true,
      data: {
        ...orders[0],
        items
      }
    });
  } catch (error) {
    console.error('Error fetching admin order details:', error);
    res.status(500).json({ success: false, message: 'Failed to load order details.' });
  }
};

// Update order status & payment status
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { order_status, payment_status, order_notes } = req.body;

    await query(
      `UPDATE orders SET
       order_status = COALESCE(?, order_status),
       payment_status = COALESCE(?, payment_status),
       order_notes = COALESCE(?, order_notes)
       WHERE id = ?`,
      [order_status, payment_status, order_notes, id]
    );

    res.json({ success: true, message: `Order #${id} status updated to ${order_status}.` });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ success: false, message: 'Failed to update order status.' });
  }
};
