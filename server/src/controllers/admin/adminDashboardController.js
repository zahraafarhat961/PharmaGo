import { query } from '../../config/db.js';

// Get Admin Dashboard Overview & Analytics
export const getAdminDashboardStats = async (req, res) => {
  try {
    // 1. Core KPIs
    const [ordersCount] = await query(`
      SELECT COUNT(DISTINCT o.id) as total,
             COALESCE(SUM(c.quantity * c.unit_price) - SUM(o.discount_amount), 0) as total_revenue
      FROM orders o
      LEFT JOIN \`contains\` c ON o.id = c.order_id
      WHERE o.order_status NOT IN ('Cancelled')
    `);
    const [customersCount] = await query("SELECT COUNT(*) as total FROM `user` WHERE role = 'customer'");
    const [openConsultations] = await query("SELECT COUNT(*) as total FROM consultations WHERE status IN ('Open', 'In Review')");

    // 2. Recent Orders
    const recentOrders = await query(`
      SELECT o.*,
             p.full_name as customer_name,
             u.email as customer_email,
             COALESCE(SUM(c.quantity * c.unit_price), 0) as total_amount,
             COALESCE(SUM(c.quantity * c.unit_price), 0) - o.discount_amount as net_amount
      FROM orders o
      JOIN \`user\` u ON o.user_id = u.id
      LEFT JOIN patient p ON u.id = p.user_id
      LEFT JOIN \`contains\` c ON o.id = c.order_id
      GROUP BY o.id
      ORDER BY o.id DESC
      LIMIT 7
    `);

    // 3. Order status distribution
    const statusDistribution = await query(`
      SELECT order_status, COUNT(*) as count
      FROM orders
      GROUP BY order_status
    `);

    res.json({
      success: true,
      data: {
        kpis: {
          total_revenue: ordersCount?.total_revenue || 0,
          total_orders: ordersCount?.total || 0,
          total_customers: customersCount?.total || 0,
          pending_prescriptions: 0,
          open_consultations: openConsultations?.total || 0,
          low_stock_count: 0,
          expiring_soon_count: 0
        },
        low_stock_items: [],
        expiring_items: [],
        recent_orders: recentOrders,
        status_distribution: statusDistribution
      }
    });
  } catch (error) {
    console.error('Error fetching admin dashboard stats:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch admin stats.' });
  }
};
