import { query } from '../../config/db.js';

// Get categories (categories table has id, name)
export const getCategories = async (req, res) => {
  try {
    const categories = await query('SELECT * FROM categories ORDER BY name ASC');
    res.json({ success: true, data: categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
  }
};

// Browse products with search, category filtering, and sorting
// (products table: bar_code_serial added; generic_name, discount_price, package_size, strength, side_effects removed; inventory removed)
export const getProducts = async (req, res) => {
  try {
    const { category, search, sort, prescription } = req.query;
    let sql = `
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = 1
    `;
    const params = [];

    if (category) {
      sql += ' AND (p.category_id = ? OR c.name LIKE ?)';
      params.push(category, `%${category}%`);
    }

    if (search) {
      sql += ' AND (p.name LIKE ? OR p.bar_code_serial LIKE ? OR p.brand LIKE ? OR p.description LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    if (prescription !== undefined && prescription !== '') {
      sql += ' AND p.prescription_required = ?';
      params.push(prescription === 'true' || prescription === '1' ? 1 : 0);
    }

    if (sort === 'price_asc') {
      sql += ' ORDER BY p.price ASC';
    } else if (sort === 'price_desc') {
      sql += ' ORDER BY p.price DESC';
    } else if (sort === 'name_asc') {
      sql += ' ORDER BY p.name ASC';
    } else {
      sql += ' ORDER BY p.id DESC';
    }

    const products = await query(sql, params);
    res.json({ success: true, count: products.length, data: products });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch products.' });
  }
};

// Get single product details
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const products = await query(
      `SELECT p.*, c.name as category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ? AND p.is_active = 1`,
      [id]
    );

    if (products.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    // Related products from the same category
    const related = await query(
      `SELECT p.id, p.name, p.price, p.brand, p.image_url, p.dosage_form
       FROM products p
       WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1
       LIMIT 4`,
      [products[0].category_id, id]
    );

    res.json({
      success: true,
      data: {
        ...products[0],
        comparisons: related
      }
    });
  } catch (error) {
    console.error('Error fetching product by id:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch product details.' });
  }
};

// Get Branches (discontinued for online pharmacy)
export const getBranches = async (req, res) => {
  res.json({ success: true, data: [] });
};

// Get Services (services table removed completely)
export const getServices = async (req, res) => {
  res.json({ success: true, data: [] });
};

// Submit Contact Message (saved in consultations)
export const submitContactMessage = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ success: false, message: 'Please fill in subject and message.' });
    }

    // Check if user exists by email, otherwise insert with user_id = null
    let userId = null;
    if (email) {
      const users = await query('SELECT id FROM `user` WHERE email = ?', [email.trim().toLowerCase()]);
      if (users.length > 0) userId = users[0].id;
    }

    const questionText = [
      name ? `From: ${name}` : '',
      email ? `Email: ${email}` : '',
      phone ? `Phone: ${phone}` : '',
      '',
      message
    ].filter(Boolean).join('\n');

    await query(
      `INSERT INTO consultations (type, user_id, subject, question, urgency, status)
       VALUES ('inquiry', ?, ?, ?, 'Low', 'Open')`,
      [userId, subject.trim(), questionText]
    );

    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out to PharmaGo! A member of our clinical team will respond shortly.'
    });
  } catch (error) {
    console.error('Error submitting contact message:', error);
    res.status(500).json({ success: false, message: 'Failed to submit message.' });
  }
};
