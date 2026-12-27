import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState('');

  // Modals
  const [showProductModal, setShowProductModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [productForm, setProductForm] = useState({
    category_id: '',
    name: '',
    bar_code_serial: '',
    brand: '',
    dosage_form: 'Tablet',
    price: '',
    description: '',
    instructions: '',
    prescription_required: 0,
    image_url: '',
    is_active: 1
  });

  const [catForm, setCatForm] = useState({
    name: ''
  });

  const fetchData = async () => {
    try {
      const [pRes, cRes] = await Promise.all([
        api.get('/admin/products'),
        api.get('/admin/categories')
      ]);
      if (pRes.data.success) setProducts(pRes.data.data);
      if (cRes.data.success) setCategories(cRes.data.data);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      category_id: categories.length > 0 ? categories[0].id : '',
      name: '',
      bar_code_serial: '',
      brand: '',
      dosage_form: 'Tablet',
      price: '',
      description: '',
      instructions: '',
      prescription_required: 0,
      image_url: '',
      is_active: 1
    });
    setShowProductModal(true);
  };

  const openEditProduct = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      category_id: prod.category_id,
      name: prod.name,
      bar_code_serial: prod.bar_code_serial || '',
      brand: prod.brand || '',
      dosage_form: prod.dosage_form || 'Tablet',
      price: prod.price,
      description: prod.description || '',
      instructions: prod.instructions || '',
      prescription_required: prod.prescription_required ? 1 : 0,
      image_url: prod.image_url || '',
      is_active: prod.is_active ? 1 : 0
    });
    setShowProductModal(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await api.put(`/admin/products/${editingProduct.id}`, productForm);
      } else {
        await api.post('/admin/products', productForm);
      }
      setShowProductModal(false);
      fetchData();
    } catch (err) {
      alert('Failed to save product.');
    }
  };

  const handleCatSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', catForm);
      setShowCatModal(false);
      setCatForm({ name: '' });
      fetchData();
    } catch (err) {
      alert('Failed to create category.');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/admin/products/${id}`);
      fetchData();
    } catch (err) {
      alert('Failed to delete product.');
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.bar_code_serial?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCat === '' || String(p.category_id) === String(selectedCat);
    return matchesSearch && matchesCat;
  });

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <span className="badge bg-white text-dark px-3 py-1 rounded-pill fw-bold mb-2">Pharmacy Catalog</span>
            <h3 className="fw-bold mb-1">Product & Medicine Management</h3>
            <p className="text-white-50 mb-0 small">
              Manage pharmaceutical catalog, barcode serials, pricing, and prescription requirements.
            </p>
          </div>
          <div className="d-flex gap-2">
            <button onClick={() => setShowCatModal(true)} className="btn btn-light rounded-pill px-3 btn-sm fw-bold shadow-sm">
              <i className="bi bi-folder-plus me-1"></i> Add Category
            </button>
            <button onClick={openAddProduct} className="btn btn-warning rounded-pill px-3 btn-sm fw-bold shadow-sm text-dark">
              <i className="bi bi-plus-circle me-1"></i> Add Product
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card pharmago-card p-3 shadow-sm">
        <div className="row g-3 align-items-center">
          <div className="col-md-6">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-light"><i className="bi bi-search"></i></span>
              <input
                type="text"
                className="form-control"
                placeholder="Search products by name, barcode, or brand..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-4">
            <select
              className="form-select form-select-sm"
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="col-md-2 text-muted small">
            <strong>{filteredProducts.length}</strong> Products Found
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="card pharmago-card p-4 shadow-sm">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Product</th>
                  <th>Barcode Serial</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Prescription</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <img
                          src={p.image_url || '/uploads/fallback.png'}
                          alt={p.name}
                          onError={(e) => { e.currentTarget.src = '/uploads/fallback.png'; }}
                          style={{ width: '40px', height: '40px', objectFit: 'contain' }}
                          className="rounded border p-1 bg-white"
                        />
                        <div>
                          <strong className="text-dark d-block">{p.name}</strong>
                          <small className="text-muted">{p.brand} • {p.dosage_form}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border font-monospace">
                        {p.bar_code_serial || 'N/A'}
                      </span>
                    </td>
                    <td><span className="badge bg-light text-dark border">{p.category_name}</span></td>
                    <td><strong className="text-dark">${Number(p.price).toFixed(2)}</strong></td>
                    <td>
                      {p.prescription_required ? (
                        <span className="badge badge-rx">Rx Required</span>
                      ) : (
                        <span className="badge badge-otc">OTC</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${p.is_active ? 'bg-success-subtle text-success' : 'bg-secondary'}`}>
                        {p.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <button
                          onClick={() => openEditProduct(p)}
                          className="btn btn-sm btn-outline-primary py-0 px-2"
                          title="Edit Product"
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="btn btn-sm btn-outline-danger py-0 px-2"
                          title="Delete Product"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {showProductModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom py-3">
                <h5 className="modal-title fw-bold">
                  {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Add New Product to Catalog'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowProductModal(false)}></button>
              </div>

              <form onSubmit={handleProductSubmit}>
                <div className="modal-body p-4 d-flex flex-column gap-3">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Product Category *</label>
                      <select
                        className="form-select form-select-sm"
                        value={productForm.category_id}
                        onChange={(e) => setProductForm({ ...productForm, category_id: e.target.value })}
                        required
                      >
                        <option value="">Select Category...</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Product Name *</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="e.g. Panadol Advance 500mg"
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Barcode Serial *</label>
                      <input
                        type="text"
                        className="form-control form-control-sm font-monospace"
                        placeholder="e.g. BAR-PAN-500"
                        value={productForm.bar_code_serial}
                        onChange={(e) => setProductForm({ ...productForm, bar_code_serial: e.target.value })}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Manufacturer / Brand</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="e.g. GlaxoSmithKline"
                        value={productForm.brand}
                        onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Dosage Form</label>
                      <select
                        className="form-select form-select-sm"
                        value={productForm.dosage_form}
                        onChange={(e) => setProductForm({ ...productForm, dosage_form: e.target.value })}
                      >
                        <option value="Tablet">Tablet</option>
                        <option value="Capsule">Capsule</option>
                        <option value="Liquid Gel Capsule">Liquid Gel Capsule</option>
                        <option value="Syrup">Syrup</option>
                        <option value="Injection">Injection</option>
                        <option value="Cream / Ointment">Cream / Ointment</option>
                        <option value="Effervescent Tablet">Effervescent Tablet</option>
                        <option value="Digital Device">Digital Device</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Retail Price ($) *</label>
                      <input
                        type="number"
                        step="0.01"
                        className="form-control form-control-sm"
                        placeholder="0.00"
                        value={productForm.price}
                        onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Image URL</label>
                    <input
                      type="url"
                      className="form-control form-control-sm"
                      placeholder="https://..."
                      value={productForm.image_url}
                      onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Clinical Description</label>
                    <textarea
                      rows="2"
                      className="form-control form-control-sm"
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    ></textarea>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Instructions & Dosage</label>
                    <textarea
                      rows="2"
                      className="form-control form-control-sm"
                      value={productForm.instructions}
                      onChange={(e) => setProductForm({ ...productForm, instructions: e.target.value })}
                    ></textarea>
                  </div>

                  <div className="d-flex gap-4">
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="rxSwitch"
                        checked={productForm.prescription_required === 1}
                        onChange={(e) => setProductForm({ ...productForm, prescription_required: e.target.checked ? 1 : 0 })}
                      />
                      <label className="form-check-label small fw-semibold" htmlFor="rxSwitch">
                        Prescription Required (Rx Only)
                      </label>
                    </div>

                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="activeSwitch"
                        checked={productForm.is_active === 1}
                        onChange={(e) => setProductForm({ ...productForm, is_active: e.target.checked ? 1 : 0 })}
                      />
                      <label className="form-check-label small fw-semibold" htmlFor="activeSwitch">
                        Active in Public Catalog
                      </label>
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top py-2">
                  <button type="button" className="btn btn-sm btn-light" onClick={() => setShowProductModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-sm btn-pharmago px-4 rounded-pill">
                    {editingProduct ? 'Save Changes' : 'Create Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add Category Modal (only name) */}
      {showCatModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom py-3">
                <h5 className="modal-title fw-bold">Create New Product Category</h5>
                <button type="button" className="btn-close" onClick={() => setShowCatModal(false)}></button>
              </div>

              <form onSubmit={handleCatSubmit}>
                <div className="modal-body p-4 d-flex flex-column gap-3">
                  <div>
                    <label className="form-label small fw-semibold">Category Name *</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="e.g. Eye & Ear Care"
                      value={catForm.name}
                      onChange={(e) => setCatForm({ name: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="modal-footer border-top py-2">
                  <button type="button" className="btn btn-sm btn-light" onClick={() => setShowCatModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-sm btn-pharmago px-4 rounded-pill">
                    Save Category
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManagement;
