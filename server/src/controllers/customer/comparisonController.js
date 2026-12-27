import { query } from '../../config/db.js';

// Get product comparisons within categories
export const getMedicineComparisons = async (req, res) => {
  try {
    const { search } = req.query;

    let sql = `
      SELECT
        p1.id as prod1_id,
        p1.name as prod1_name,
        p1.brand as prod1_brand,
        p1.dosage_form as prod1_form,
        p1.price as prod1_price,
        p1.image_url as prod1_image,
        p2.id as prod2_id,
        p2.name as prod2_name,
        p2.brand as prod2_brand,
        p2.dosage_form as prod2_form,
        p2.price as prod2_price,
        p2.image_url as prod2_image,
        c.name as category_name
      FROM products p1
      JOIN products p2 ON p1.category_id = p2.category_id AND p1.id < p2.id
      JOIN categories c ON p1.category_id = c.id
      WHERE p1.is_active = 1 AND p2.is_active = 1
    `;
    const params = [];

    if (search) {
      sql += ' AND (p1.name LIKE ? OR p2.name LIKE ? OR c.name LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    sql += ' ORDER BY c.name ASC LIMIT 20';

    const comparisons = await query(sql, params);

    const enriched = comparisons.map(item => {
      const price1 = Number(item.prod1_price);
      const price2 = Number(item.prod2_price);
      const diff = Math.abs(price1 - price2);
      const cheaperProd = price1 < price2 ? item.prod1_name : item.prod2_name;

      return {
        id: `${item.prod1_id}-${item.prod2_id}`,
        active_ingredient: item.category_name,
        indication: `Category: ${item.category_name}`,
        comparison_notes: `${cheaperProd} is $${diff.toFixed(2)} cheaper`,
        ...item,
        brand_effective_price: price1,
        generic_effective_price: price2,
        savings_amount: diff.toFixed(2),
        savings_percentage: price1 > 0 ? Math.round((diff / Math.max(price1, price2)) * 100) : 0
      };
    });

    res.json({ success: true, count: enriched.length, data: enriched });
  } catch (error) {
    console.error('Error fetching comparisons:', error);
    res.status(500).json({ success: false, message: 'Failed to load medicine comparisons.' });
  }
};
