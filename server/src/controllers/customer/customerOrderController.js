import { query } from '../../config/db.js';
import { getLockedProductsForUser } from '../../utils/clinicalSafety.js';

// Place an order (inserts into orders and relation contains)
export const createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      items, // array of { product_id, quantity, frequency }
      payment_method,
      shipping_address,
      contact_phone,
      order_notes
    } = req.body;

    const parsedItems = typeof items === 'string' ? JSON.parse(items) : items;

    if (!parsedItems || !Array.isArray(parsedItems) || parsedItems.length === 0) {
      return res.status(400).json({ success: false, message: 'Your shopping cart is empty.' });
    }

    if (!shipping_address || !contact_phone) {
      return res.status(400).json({ success: false, message: 'Shipping address and contact phone are required.' });
    }

    // Verify products, prices, and AI safety locks
    const lockedProducts = await getLockedProductsForUser(userId);
    const lockedMap = new Map(lockedProducts.map((l) => [l.product_id, l.reason]));

    let subtotal = 0;
    const validatedItems = [];

    for (const item of parsedItems) {
      const prods = await query('SELECT * FROM products WHERE id = ? AND is_active = 1', [item.product_id]);
      if (prods.length === 0) {
        return res.status(400).json({ success: false, message: `Product ID ${item.product_id} is unavailable.` });
      }
      const prod = prods[0];
      if (lockedMap.has(prod.id)) {
        return res.status(403).json({
          success: false,
          message: `"${prod.name}" is locked for your account by PharmaGo AI: ${lockedMap.get(prod.id)}`
        });
      }
      const unitPrice = Number(prod.price);
      const qty = parseInt(item.quantity, 10) || 1;
      const lineTotal = unitPrice * qty;

      subtotal += lineTotal;

      validatedItems.push({
        product_id: prod.id,
        quantity: qty,
        unit_price: unitPrice,
        frequency: item.frequency || null
      });
    }

    const initialOrderStatus = 'Pending';
    const initialPaymentStatus = payment_method === 'Credit Card' ? 'paid' : 'pending';

    // Insert order (removed order_number, total_amount, net_amount, delivery_fee, payment_method)
    const orderResult = await query(
      `INSERT INTO orders
       (user_id, discount_amount, payment_status, order_status, shipping_address, contact_phone, order_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        0.00,
        initialPaymentStatus,
        initialOrderStatus,
        shipping_address.trim(),
        contact_phone.trim(),
        order_notes || null
      ]
    );

    const orderId = orderResult.insertId;

    // Insert into relation contains (removed total_price, prescription; added frequency, date)
    for (const item of validatedItems) {
      await query(
        `INSERT INTO \`contains\` (order_id, product_id, quantity, unit_price, frequency, date)
         VALUES (?, ?, ?, ?, ?, CURDATE())`,
        [orderId, item.product_id, item.quantity, item.unit_price, item.frequency]
      );
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: {
        id: orderId,
        net_amount: subtotal,
        order_status: initialOrderStatus
      }
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: 'Failed to place order.' });
  }
};

// Get all orders of current user
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await query(
      `SELECT o.*,
              COUNT(c.id) as total_items,
              COALESCE(SUM(c.quantity * c.unit_price), 0) as total_amount,
              COALESCE(SUM(c.quantity * c.unit_price), 0) - o.discount_amount as net_amount
       FROM orders o
       LEFT JOIN \`contains\` c ON o.id = c.order_id
       WHERE o.user_id = ?
       GROUP BY o.id
       ORDER BY o.id DESC`,
      [userId]
    );

    res.json({ success: true, data: orders });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch your orders.' });
  }
};

// Get single order details with items from relation contains
export const getOrderDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const orders = await query(
      `SELECT o.*,
              COALESCE(SUM(c.quantity * c.unit_price), 0) as total_amount,
              COALESCE(SUM(c.quantity * c.unit_price), 0) - o.discount_amount as net_amount
       FROM orders o
       LEFT JOIN \`contains\` c ON o.id = c.order_id
       WHERE o.id = ? AND o.user_id = ?
       GROUP BY o.id`,
      [id, userId]
    );

    if (orders.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const items = await query(
      `SELECT c.*,
              (c.quantity * c.unit_price) as total_price,
              p.name as product_name, p.bar_code_serial, p.brand, p.dosage_form, p.image_url, p.prescription_required
       FROM \`contains\` c
       JOIN products p ON c.product_id = p.id
       WHERE c.order_id = ?`,
      [id]
    );

    res.json({
      success: true,
      data: {
        ...orders[0],
        items
      }
    });
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch order details.' });
  }
};
