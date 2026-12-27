import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';

const MedicineComparison = () => {
  const [comparisons, setComparisons] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  const fetchComparisons = async (term = '') => {
    setLoading(true);
    try {
      const res = await api.get(`/customer/comparisons?search=${encodeURIComponent(term)}`);
      if (res.data.success) {
        setComparisons(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching comparisons:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComparisons();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchComparisons(searchTerm);
  };

  const handleAddToCart = (productObj, name) => {
    addToCart(productObj, 1);
    alert(`"${name}" added to cart!`);
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <div>
          <span className="badge bg-warning text-dark px-3 py-1 rounded-pill fw-bold mb-2">Save on Prescriptions</span>
        </div>
        <h3 className="fw-bold mb-1">Medicine Price & Generic Comparison</h3>
        <p className="text-white-50 mb-0 small">
          Discover bioequivalent generic alternatives with identical active ingredients, purity, and clinical efficacy — at up to 60% lower cost.
        </p>
      </div>

      {/* Search Bar */}
      <div className="card pharmago-card p-3 shadow-sm">
        <form onSubmit={handleSearch} className="row g-2 align-items-center">
          <div className="col-md-10">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0"><i className="bi bi-search text-muted"></i></span>
              <input
                type="text"
                className="form-control border-start-0 ps-0"
                placeholder="Search by active ingredient (e.g. Paracetamol, Atorvastatin) or indication..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-2">
            <button type="submit" className="btn btn-pharmago w-100 rounded-pill">
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Comparisons List */}
      {loading ? (
        <div className="card pharmago-card p-5 text-center">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2 text-muted small">Loading medicine price comparisons...</p>
        </div>
      ) : comparisons.length === 0 ? (
        <div className="card pharmago-card p-5 text-center">
          <i className="bi bi-arrow-left-right fs-1 text-muted mb-2"></i>
          <h5 className="fw-bold">No Medicine Comparisons Found</h5>
          <p className="text-muted small">Try searching for other active ingredients like Paracetamol or Atorvastatin.</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {comparisons.map((item) => (
            <div key={item.id} className="card pharmago-card p-4 shadow-sm">
              <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom flex-wrap gap-2">
                <div>
                  <span className="badge bg-primary-subtle text-primary border me-2">{item.indication}</span>
                  <strong className="text-dark fs-6">Active Ingredient: {item.active_ingredient}</strong>
                </div>
                {item.savings_percentage > 0 && (
                  <span className="badge bg-success px-3 py-2 fs-6 rounded-pill">
                    <i className="bi bi-tag-fill me-1"></i> Save ${item.savings_amount} ({item.savings_percentage}%)
                  </span>
                )}
              </div>

              {/* Side-by-side product cards */}
              <div className="row g-4 align-items-center">
                {/* Brand Medicine */}
                <div className="col-md-5">
                  <div className="p-3 rounded-3 bg-light border h-100 d-flex flex-column">
                    <span className="badge bg-secondary-subtle text-dark border align-self-start mb-2 small">
                      Brand Originator
                    </span>
                    <h6 className="fw-bold mb-1">{item.prod1_name}</h6>
                    <small className="text-muted d-block mb-3">
                      {item.prod1_brand} • {item.prod1_form}
                    </small>

                    <div className="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">
                      <span className="fs-5 fw-bold text-dark">${item.brand_effective_price}</span>
                      <button
                        onClick={() => handleAddToCart({ id: item.prod1_id, name: item.prod1_name, price: item.brand_effective_price, prescription_required: item.prod1_rx }, item.prod1_name)}
                        className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                      >
                        Add Brand
                      </button>
                    </div>
                  </div>
                </div>

                {/* Comparison Divider Arrow */}
                <div className="col-md-2 text-center d-none d-md-block">
                  <div className="p-2 rounded-circle bg-primary-subtle text-primary d-inline-block">
                    <i className="bi bi-arrow-left-right fs-4"></i>
                  </div>
                  <div className="small text-muted mt-1 fw-semibold">Bioequivalent</div>
                </div>

                {/* Generic Medicine */}
                <div className="col-md-5">
                  <div className="p-3 rounded-3 border border-success-subtle bg-success-subtle bg-opacity-10 h-100 d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="badge bg-success text-white small">
                        Certified Generic Alternative
                      </span>
                      <span className="badge bg-success-subtle text-success border small">
                        Save {item.savings_percentage}%
                      </span>
                    </div>
                    <h6 className="fw-bold mb-1 text-success">{item.prod2_name}</h6>
                    <small className="text-muted d-block mb-3">
                      {item.prod2_brand} • {item.prod2_form}
                    </small>

                    <div className="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">
                      <div>
                        <span className="fs-4 fw-bold text-success">${item.generic_effective_price}</span>
                        <small className="text-muted text-decoration-line-through ms-2">${item.brand_effective_price}</small>
                      </div>
                      <button
                        onClick={() => handleAddToCart({ id: item.prod2_id, name: item.prod2_name, price: item.generic_effective_price, prescription_required: item.prod2_rx }, item.prod2_name)}
                        className="btn btn-sm btn-pharmago rounded-pill px-3"
                      >
                        <i className="bi bi-cart-plus me-1"></i> Choose Generic
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Clinical Equivalence Note */}
              {item.comparison_notes && (
                <div className="mt-3 p-2 rounded bg-light small text-secondary">
                  <i className="bi bi-info-circle text-primary me-1"></i>
                  <strong>Clinical Note:</strong> {item.comparison_notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MedicineComparison;
