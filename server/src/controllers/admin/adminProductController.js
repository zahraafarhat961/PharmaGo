import { query } from '../../config/db.js';

// Get all products (admin view)
export const getAllProductsAdmin = async (req, res) => {
  try {
    const products = await query(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      GROUP BY p.id
      ORDER BY p.id DESC
    `);
    res.json({ success: true, count: products.length, data: products });
  } catch (error) {
    console.error('Error fetching admin products:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch products.' });
  }
};

// Create Product (removed generic_name, discount_price, package_size, strength, side_effects; added bar_code_serial)
export const createProduct = async (req, res) => {
  try {
    const {
      category_id,
      name,
      bar_code_serial,
      brand,
      dosage_form,
      price,
      description,
      instructions,
      prescription_required,
      image_url,
      is_active
    } = req.body;

    if (!category_id || !name || !price) {
      return res.status(400).json({ success: false, message: 'Category, product name, and price are required.' });
    }

    const result = await query(
      `INSERT INTO products
       (category_id, name, bar_code_serial, brand, dosage_form, price, description, instructions, prescription_required, image_url, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        category_id,
        name.trim(),
        bar_code_serial ? bar_code_serial.trim() : null,
        brand ? brand.trim() : null,
        dosage_form || 'Tablet',
        parseFloat(price),
        description || null,
        instructions || null,
        prescription_required ? 1 : 0,
        image_url || null,
        is_active !== undefined ? (is_active ? 1 : 0) : 1
      ]
    );

    res.status(201).json({ success: true, message: 'Product created successfully.', product_id: result.insertId });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ success: false, message: 'Failed to create product.' });
  }
};

// Update Product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      category_id,
      name,
      bar_code_serial,
      brand,
      dosage_form,
      price,
      description,
      instructions,
      prescription_required,
      image_url,
      is_active
    } = req.body;

    await query(
      `UPDATE products SET
       category_id = COALESCE(?, category_id),
       name = COALESCE(?, name),
       bar_code_serial = COALESCE(?, bar_code_serial),
       brand = COALESCE(?, brand),
       dosage_form = COALESCE(?, dosage_form),
       price = COALESCE(?, price),
       description = COALESCE(?, description),
       instructions = COALESCE(?, instructions),
       prescription_required = COALESCE(?, prescription_required),
       image_url = COALESCE(?, image_url),
       is_active = COALESCE(?, is_active)
       WHERE id = ?`,
      [
        category_id,
        name ? name.trim() : null,
        bar_code_serial ? bar_code_serial.trim() : null,
        brand ? brand.trim() : null,
        dosage_form,
        price !== undefined ? parseFloat(price) : null,
        description,
        instructions,
        prescription_required !== undefined ? (prescription_required ? 1 : 0) : null,
        image_url,
        is_active !== undefined ? (is_active ? 1 : 0) : null,
        id
      ]
    );

    res.json({ success: true, message: 'Product updated successfully.' });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ success: false, message: 'Failed to update product.' });
  }
};

// Delete Product
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM products WHERE id = ?', [id]);
    res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ success: false, message: 'Failed to delete product.' });
  }
};

// Categories (only id, name)
export const getAllCategories = async (req, res) => {
  try {
    const categories = await query('SELECT * FROM categories ORDER BY name ASC');
    res.json({ success: true, data: categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }

    const result = await query(
      'INSERT INTO categories (name) VALUES (?)',
      [name.trim()]
    );

    res.status(201).json({ success: true, message: 'Category created successfully.', id: result.insertId });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ success: false, message: 'Failed to create category.' });
  }
};
