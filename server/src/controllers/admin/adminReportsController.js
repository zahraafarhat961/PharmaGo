import { query } from '../../config/db.js';

// Get comprehensive pharmacy reports and analytics
export const getPharmacyReports = async (req, res) => {
  try {
    // 1. Sales by category
    const salesByCategory = await query(`
      SELECT c.name as category_name,
             COUNT(c2.id) as units_sold,
             COALESCE(SUM(c2.quantity * c2.unit_price), 0) as total_revenue
      FROM categories c
      JOIN products p ON c.id = p.category_id
      JOIN \`contains\` c2 ON p.id = c2.product_id
      JOIN orders o ON c2.order_id = o.id
      WHERE o.order_status NOT IN ('Cancelled')
      GROUP BY c.id
      ORDER BY total_revenue DESC
    `);

    // 2. Top Selling Products
    const topProducts = await query(`
      SELECT p.id, p.name, p.brand, p.dosage_form,
             SUM(c.quantity) as total_quantity_sold,
             SUM(c.quantity * c.unit_price) as total_sales
      FROM \`contains\` c
      JOIN products p ON c.product_id = p.id
      JOIN orders o ON c.order_id = o.id
      WHERE o.order_status NOT IN ('Cancelled')
      GROUP BY p.id
      ORDER BY total_quantity_sold DESC
      LIMIT 10
    `);

    // 3. Online Pharmacy Overall Performance Metrics
    const [onlineMetrics] = await query(`
      SELECT
        COUNT(DISTINCT o.id) as total_orders,
        COALESCE(SUM(c.quantity * c.unit_price) - SUM(o.discount_amount), 0) as total_revenue,
        (SELECT COUNT(*) FROM \`user\` WHERE role = 'customer') as total_patients
      FROM orders o
      LEFT JOIN \`contains\` c ON o.id = c.order_id
      WHERE o.order_status != 'Cancelled'
    `);

    // 4. Order status breakdown
    const statusBreakdown = await query(`
      SELECT
        order_status,
        COUNT(id) as total_orders
      FROM orders
      GROUP BY order_status
    `);

    res.json({
      success: true,
      data: {
        sales_by_category: salesByCategory,
        top_products: topProducts,
        expiry_forecast: {
          expired: 0,
          expiring_30_days: 0,
          expiring_60_days: 0,
          expiring_90_days: 0,
          safe_stock: 0
        },
        online_performance: {
          ...onlineMetrics,
          total_inventory_units: 0
        },
        branch_performance: [],
        monthly_revenue: statusBreakdown
      }
    });
  } catch (error) {
    console.error('Reports Error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate pharmacy reports.' });
  }
};
