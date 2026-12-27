import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const PriceComparisonManagement = () => {
  const [comparisons, setComparisons] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [form, setForm] = useState({
    active_ingredient: '',
    indication: '',
    product_id_1: '',
    product_id_2: '',
    comparison_notes: ''
  });

  const fetchData = async () => {
    try {
      const [cRes, pRes] = await Promise.all([
        api.get('/admin/comparisons'),
        api.get('/admin/products')
      ]);
      if (cRes.data.success) setComparisons(cRes.data.data);
      if (pRes.data.success) {
        setProducts(pRes.data.data);
        if (pRes.data.data.length >= 2 && !form.product_id_1) {
          setForm(prev => ({
            ...prev,
            product_id_1: pRes.data.data[0].id,
            product_id_2: pRes.data.data[1].id
          }));
        }
      }
    } catch (err) {
      console.error('Error fetching comparisons:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.product_id_1 === form.product_id_2) {
      alert('Please select two different products to compare.');
      return;
    }

    try {
      await api.post('/admin/comparisons', form);
      setShowAddModal(false);
      fetchData();
      setForm(prev => ({
        ...prev,
        active_ingredient: '',
        indication: '',
        comparison_notes: ''
      }));
    } catch (err) {
      alert('Failed to save comparison mapping.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this generic comparison mapping?')) return;
    try {
      await api.delete(`/admin/comparisons/${id}`);
      fetchData();
    } catch (err) {
      alert('Failed to delete comparison.');
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <span className="badge bg-white text-dark px-3 py-1 rounded-pill fw-bold mb-2">Prescription Savings</span>
            <h3 className="fw-bold mb-1">Price & Product Comparison Management</h3>
            <p className="text-white-50 mb-0 small">
              Map brand medications to certified generic bioequivalents to help patients save money transparently.
            </p>
          </div>
          <button onClick={() => setShowAddModal(true)} className="btn btn-light rounded-pill px-4 fw-bold text-dark btn-sm">
            <i className="bi bi-plus-circle me-1 text-primary"></i> Map New Comparison
          </button>
        </div>
      </div>

      {/* Comparisons Table */}
      <div className="card pharmago-card p-4 shadow-sm">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        ) : comparisons.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-arrow-left-right fs-1 d-block mb-2"></i>
            <h6>No Medicine Comparisons Defined</h6>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Active Ingredient</th>
                  <th>Indication</th>
                  <th>Brand Reference</th>
                  <th>Generic Bioequivalent</th>
                  <th>Price Difference</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {comparisons.map((c) => {
                  const p1 = Number(c.prod1_price);
                  const p2 = Number(c.prod2_price);
                  const diff = (p1 - p2).toFixed(2);
                  const pct = p1 > 0 ? Math.round(((p1 - p2) / p1) * 100) : 0;

                  return (
                    <tr key={c.id}>
                      <td className="fw-bold text-dark">{c.active_ingredient}</td>
                      <td><span className="badge bg-light text-dark border">{c.indication}</span></td>
                      <td>
                        <strong>{c.prod1_name}</strong>
                        <div className="text-muted">{c.prod1_brand} (${c.prod1_price})</div>
                      </td>
                      <td>
                        <strong className="text-success">{c.prod2_name}</strong>
                        <div className="text-muted">{c.prod2_brand} (${c.prod2_price})</div>
                      </td>
                      <td>
                        <span className="badge bg-success-subtle text-success fs-6">
                          Save ${diff} ({pct}%)
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => handleDelete(c.id)}
                          className="btn btn-sm btn-outline-danger py-0 px-2"
                          title="Delete Mapping"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Comparison Modal */}
      {showAddModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom py-3">
                <h5 className="modal-title fw-bold">Map Generic & Brand Comparison</h5>
                <button type="button" className="btn-close" onClick={() => setShowAddModal(false)}></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4 d-flex flex-column gap-3">
                  <div>
                    <label className="form-label small fw-semibold">Active Ingredient (Chemical / Molecule) *</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="e.g. Paracetamol 500mg, Atorvastatin 20mg"
                      value={form.active_ingredient}
                      onChange={(e) => setForm({ ...form, active_ingredient: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Therapeutic Indication *</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="e.g. Pain & Fever Relief, Cholesterol Reduction"
                      value={form.indication}
                      onChange={(e) => setForm({ ...form, indication: e.target.value })}
                      required
                    />
                  </div>

                  <div className="row g-2">
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold">Brand Medicine (Originator) *</label>
                      <select
                        className="form-select form-select-sm"
                        value={form.product_id_1}
                        onChange={(e) => setForm({ ...form, product_id_1: e.target.value })}
                        required
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.name} (${p.price})</option>
                        ))}
                      </select>
                    </div>

                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold">Generic Medicine (Alternative) *</label>
                      <select
                        className="form-select form-select-sm"
                        value={form.product_id_2}
                        onChange={(e) => setForm({ ...form, product_id_2: e.target.value })}
                        required
                      >
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.name} (${p.price})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Clinical Bioequivalence Notes</label>
                    <textarea
                      rows="3"
                      className="form-control form-control-sm"
                      placeholder="e.g. Identical therapeutic action with equivalent bioavailability and FDA approval."
                      value={form.comparison_notes}
                      onChange={(e) => setForm({ ...form, comparison_notes: e.target.value })}
                    ></textarea>
                  </div>
                </div>

                <div className="modal-footer border-top py-2">
                  <button type="button" className="btn btn-sm btn-light" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-sm btn-pharmago px-4 rounded-pill">
                    Save Comparison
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

export default PriceComparisonManagement;
