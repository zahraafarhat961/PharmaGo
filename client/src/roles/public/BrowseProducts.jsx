import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const BrowseProducts = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [prescriptionOnly, setPrescriptionOnly] = useState(searchParams.get('prescription') || '');
  const [sortBy, setSortBy] = useState('newest');

  // Selected product for detail modal
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [modalQty, setModalQty] = useState(1);

  // Auth & Cart
  const { isAuthenticated, user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [lockedMap, setLockedMap] = useState({});

  // Fetch categories once
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await api.get('/public/categories');
        if (res.data.success) {
          setCategories(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCats();
  }, []);

  // Fetch products whenever filters change
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchTerm) params.append('search', searchTerm);
        if (selectedCategory) params.append('category', selectedCategory);
        if (prescriptionOnly) params.append('prescription', prescriptionOnly);
        if (sortBy) params.append('sort', sortBy);

        const res = await api.get(`/public/products?${params.toString()}`);
        if (res.data.success) {
          setProducts(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchTerm, selectedCategory, prescriptionOnly, sortBy]);

  // Fetch AI-locked products for logged-in customer
  useEffect(() => {
    const fetchLocked = async () => {
      if (!isAuthenticated || user?.role !== 'customer') {
        setLockedMap({});
        return;
      }
      try {
        const res = await api.get('/customer/locked-products');
        if (res.data.success) {
          const map = {};
          res.data.data.forEach((l) => {
            map[l.product_id] = l.reason;
          });
          setLockedMap(map);
        }
      } catch (err) {
        console.error('Error fetching locked products:', err);
      }
    };
    fetchLocked();
  }, [isAuthenticated, user]);

  // Open Product Details Modal
  const openProductDetail = async (prodId) => {
    setDetailLoading(true);
    setModalQty(1);
    try {
      const res = await api.get(`/public/products/${prodId}`);
      if (res.data.success) {
        setSelectedProduct(res.data.data);
      }
    } catch (err) {
      console.error('Error loading product detail:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleAddToCart = (product, quantity = 1) => {
    if (!isAuthenticated) {
      if (window.confirm('You must be logged in to your Customer Account to add items to the cart or place an order. Would you like to log in now?')) {
        navigate(`/login?redirect=/products`);
      }
      return;
    }

    if (lockedMap[product.id]) {
      alert(`This medicine is locked for you by PharmaGo AI:\n${lockedMap[product.id]}`);
      return;
    }

    addToCart(product, quantity);
    alert(`Added ${quantity} x "${product.name}" to your cart.`);
    setSelectedProduct(null);
  };

  return (
    <div className="min-vh-100 bg-white">
      {/* Page Header */}
      <section className="pharmago-header py-5 text-white">
        <div className="container">
          <span className="badge px-3 py-2 rounded-pill fw-bold mb-2" style={{ backgroundColor: 'var(--rose)', color: 'var(--navy)' }}>
            Online Dispensary
          </span>
          <h1 className="display-6 fw-bold mb-1">Browse Products &amp; Medicines</h1>
          <p className="mb-0" style={{ color: '#c9bfca' }}>
            Public catalog browsing is open to everyone. Log in or sign up to add items to your cart and checkout.
          </p>
        </div>
      </section>

      <div className="container py-5">

        {/* Filter Bar */}
        <div className="card pharmago-card p-3 mb-4 shadow-sm">
          <div className="row g-3 align-items-center">
            {/* Search Input */}
            <div className="col-lg-4 col-md-6">
              <div className="input-group">
                <span className="input-group-text bg-white border-end-0">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 ps-0"
                  placeholder="Search by medicine name, generic, or brand..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Category Dropdown */}
            <div className="col-lg-3 col-md-6">
              <select
                className="form-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Prescription Filter */}
            <div className="col-lg-3 col-md-6">
              <select
                className="form-select"
                value={prescriptionOnly}
                onChange={(e) => setPrescriptionOnly(e.target.value)}
              >
                <option value="">All Medicine Types</option>
                <option value="false">Over-The-Counter (OTC Only)</option>
                <option value="true">Prescription Required (Rx Only)</option>
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="col-lg-2 col-md-6">
              <select
                className="form-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
            <p className="mt-2 text-muted small">Loading medicines catalog...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="card pharmago-card p-5 text-center my-4">
            <i className="bi bi-search fs-1 text-muted mb-3"></i>
            <h4 className="fw-bold">No Products Found</h4>
            <p className="text-muted small">Try modifying your search keywords or resetting category filters.</p>
            <div>
              <button
                onClick={() => { setSearchTerm(''); setSelectedCategory(''); setPrescriptionOnly(''); }}
                className="btn btn-sm btn-pharmago-outline rounded-pill px-4"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            {products.map((p) => {
              const lockReason = lockedMap[p.id];
              const isLocked = Boolean(lockReason);
              return (
              <div key={p.id} className="col-xl-3 col-lg-4 col-md-6">
                <div className={`card pharmago-card h-100 d-flex flex-column ${isLocked ? 'border-danger opacity-75' : ''}`}>
                  {/* Product Image & Badges */}
                  <div
                    className="position-relative p-3 text-center bg-white cursor-pointer"
                    style={{ height: '200px', cursor: 'pointer' }}
                    onClick={() => openProductDetail(p.id)}
                  >
                    <img
                      src={p.image_url || '/uploads/fallback.png'}
                      alt={p.name}
                      onError={(e) => { e.currentTarget.src = '/uploads/fallback.png'; }}
                      style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                    />
                    <div className="position-absolute top-0 start-0 m-2 d-flex flex-column gap-1 align-items-start">
                      {p.prescription_required ? (
                        <span className="badge badge-rx">Rx Required</span>
                      ) : (
                        <span className="badge badge-otc">OTC Available</span>
                      )}
                      {isLocked && (
                        <span className="badge bg-danger">
                          <i className="bi bi-lock-fill me-1"></i>Locked by AI
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="card-body p-3 d-flex flex-column bg-white">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <small className="text-muted fw-semibold">{p.brand || 'PharmaGo'}</small>
                      <small className="text-secondary">{p.dosage_form}</small>
                    </div>

                    <h6
                      className="fw-bold mb-1 text-truncate cursor-pointer hover-primary"
                      title={p.name}
                      onClick={() => openProductDetail(p.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      {p.name}
                    </h6>

                    <small className="text-muted mb-2 text-truncate">
                      {p.bar_code_serial ? `Barcode: ${p.bar_code_serial} • ` : ''}{p.dosage_form}
                    </small>

                    {isLocked && (
                      <div className="alert alert-danger py-1 px-2 mb-2 small" style={{ fontSize: '0.75rem' }}>
                        <i className="bi bi-shield-exclamation me-1"></i>{lockReason}
                      </div>
                    )}

                    <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                      <div>
                        <span className="fw-bold text-dark fs-5">${Number(p.price).toFixed(2)}</span>
                      </div>

                      <div className="d-flex align-items-center gap-2">
                        <button
                          onClick={() => openProductDetail(p.id)}
                          className="btn btn-sm btn-outline-secondary rounded-circle d-inline-flex align-items-center justify-content-center p-0"
                          style={{ width: '36px', height: '36px' }}
                          title="View Details"
                        >
                          <i className="bi bi-info-circle"></i>
                        </button>
                        <button
                          onClick={() => handleAddToCart(p, 1)}
                          disabled={isLocked}
                          className={`btn btn-sm rounded-pill d-inline-flex align-items-center justify-content-center px-3 py-0 ${
                            isLocked ? 'btn-danger disabled' : 'btn-pharmago'
                          }`}
                          style={{ height: '36px' }}
                          title={isLocked ? lockReason : isAuthenticated ? "Add to Cart" : "Login required to purchase"}
                        >
                          <i className={`bi ${isLocked ? 'bi-lock-fill' : 'bi-cart-plus'} me-1`}></i>
                          <span>{isLocked ? 'Locked' : 'Add'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        )}

        {/* Product Detail Modal */}
        {selectedProduct && (
          <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
              <div className="modal-content border-0 shadow-lg rounded-4">
                <div className="modal-header border-bottom py-3">
                  <div className="d-flex align-items-center gap-2">
                    <h5 className="modal-title fw-bold mb-0">{selectedProduct.name}</h5>
                    {selectedProduct.prescription_required ? (
                      <span className="badge badge-rx">Prescription Required</span>
                    ) : (
                      <span className="badge badge-otc">Over-The-Counter</span>
                    )}
                  </div>
                  <button type="button" className="btn-close" onClick={() => setSelectedProduct(null)}></button>
                </div>

                <div className="modal-body p-4">
                  <div className="row g-4">
                    <div className="col-md-5 text-center">
                      <img
                        src={selectedProduct.image_url || '/uploads/fallback.png'}
                        alt={selectedProduct.name}
                        onError={(e) => { e.currentTarget.src = '/uploads/fallback.png'; }}
                        className="img-fluid rounded-3 border p-2"
                        style={{ maxHeight: '250px', objectFit: 'contain' }}
                      />
                      <div className="mt-3 p-2 bg-light rounded text-start small">
                        <div><strong>Brand:</strong> {selectedProduct.brand || 'N/A'}</div>
                        <div><strong>Barcode Serial:</strong> {selectedProduct.bar_code_serial || 'N/A'}</div>
                        <div><strong>Dosage Form:</strong> {selectedProduct.dosage_form}</div>
                      </div>
                    </div>

                    <div className="col-md-7">
                      <div className="mb-3">
                        <span className="text-muted small d-block">Price:</span>
                        <div className="d-flex align-items-baseline gap-2">
                          <span className="fs-3 fw-bold text-success">
                            ${Number(selectedProduct.price).toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <div className="mb-3">
                        <h6 className="fw-bold mb-1">Description:</h6>
                        <p className="text-secondary small">{selectedProduct.description || 'No description provided.'}</p>
                      </div>

                      {selectedProduct.instructions && (
                        <div className="mb-3">
                          <h6 className="fw-bold mb-1">Dosage & Instructions:</h6>
                          <p className="text-secondary small">{selectedProduct.instructions}</p>
                        </div>
                      )}

                      {/* Online Availability */}
                      <div className="mb-3 p-2 rounded bg-light border small text-muted d-flex align-items-center gap-2">
                        <i className="bi bi-truck text-primary fs-5"></i>
                        <span>In stock and available for fast online doorstep delivery.</span>
                      </div>

                      {/* Generic Alternatives Comparison Link */}
                      {selectedProduct.comparisons && selectedProduct.comparisons.length > 0 && (
                        <div className="p-2 mb-3 rounded bg-success-subtle border border-success-subtle small text-success">
                          <i className="bi bi-lightbulb-fill me-1"></i>
                          <strong>Save Money:</strong> A lower-cost bioequivalent generic ({selectedProduct.comparisons[0].alt_name}) is available!
                        </div>
                      )}

                      {/* AI Safety Lock Warning */}
                      {lockedMap[selectedProduct.id] && (
                        <div className="alert alert-danger small mb-3">
                          <i className="bi bi-lock-fill me-1"></i>
                          <strong>Locked for Your Safety:</strong> {lockedMap[selectedProduct.id]}
                        </div>
                      )}

                      {/* Quantity & Action */}
                      <div className="d-flex align-items-center gap-3 pt-3 border-top">
                        <div className="d-flex align-items-center border rounded">
                          <button
                            type="button"
                            className="btn btn-sm btn-light px-2"
                            disabled={Boolean(lockedMap[selectedProduct.id])}
                            onClick={() => setModalQty(Math.max(1, modalQty - 1))}
                          >
                            -
                          </button>
                          <span className="px-3 fw-bold">{modalQty}</span>
                          <button
                            type="button"
                            className="btn btn-sm btn-light px-2"
                            disabled={Boolean(lockedMap[selectedProduct.id])}
                            onClick={() => setModalQty(modalQty + 1)}
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={Boolean(lockedMap[selectedProduct.id])}
                          className={`btn flex-grow-1 rounded-pill ${
                            lockedMap[selectedProduct.id] ? 'btn-danger disabled' : 'btn-pharmago'
                          }`}
                          onClick={() => handleAddToCart(selectedProduct, modalQty)}
                        >
                          <i className={`bi ${lockedMap[selectedProduct.id] ? 'bi-lock-fill' : 'bi-cart-plus'} me-1`}></i>
                          {lockedMap[selectedProduct.id]
                            ? 'Locked by AI Safety'
                            : isAuthenticated
                            ? `Add ${modalQty} to Cart`
                            : 'Login to Purchase'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BrowseProducts;
