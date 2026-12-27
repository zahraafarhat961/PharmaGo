import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';

const RefillReminders = () => {
  const { addToCart } = useCart();
  const [reminders, setReminders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    product_id: '',
    dosage: '',
    frequency: 'Once Daily',
    reminder_time: '08:00',
    next_refill_date: '',
    notification_notes: ''
  });

  const fetchReminders = async () => {
    try {
      const [rRes, pRes] = await Promise.all([
        api.get('/customer/refills'),
        api.get('/public/products')
      ]);
      if (rRes.data.success) setReminders(rRes.data.data);
      if (pRes.data.success) setProducts(pRes.data.data);
    } catch (err) {
      console.error('Error fetching refills:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleProductSelect = (e) => {
    const prodId = e.target.value;
    const selected = products.find(p => p.id === parseInt(prodId, 10));
    if (selected) {
      setFormData({
        ...formData,
        product_id: prodId,
        dosage: `${selected.dosage_form}`
      });
    } else {
      setFormData({ ...formData, product_id: '' });
    }
  };

  const handleCreateReminder = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/customer/refills', formData);
      if (res.data.success) {
        setShowAddModal(false);
        fetchReminders();
        setFormData({
          product_id: '',
          dosage: '',
          frequency: 'Once Daily',
          reminder_time: '08:00',
          next_refill_date: '',
          notification_notes: ''
        });
      }
    } catch (err) {
      alert('Failed to save reminder.');
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    try {
      await api.put(`/customer/refills/${id}`, { status: newStatus });
      fetchReminders();
    } catch (err) {
      alert('Failed to update status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this refill reminder?')) return;
    try {
      await api.delete(`/customer/refills/${id}`);
      fetchReminders();
    } catch (err) {
      alert('Failed to delete reminder.');
    }
  };

  const handleOrderRefill = (r) => {
    if (r.product_id) {
      const p = products.find(prod => prod.id === r.product_id);
      if (p) {
        addToCart(p, 1);
        alert(`Added ${p.name} to your cart for 1-click refill.`);
        return;
      }
    }
    alert(`Refill request scheduled for ${r.medication_name}.`);
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Top Banner */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div>
            <span className="badge bg-warning text-dark px-3 py-1 rounded-pill fw-bold mb-2">Automated Adherence</span>
            <h3 className="fw-bold mb-1">Medication Refill Reminders</h3>
            <p className="text-white-50 mb-0 small">
              Never run out of your essential therapies. Set recurring schedules and 1-click refills.
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn btn-light text-primary rounded-pill px-4 fw-bold shadow-sm"
          >
            <i className="bi bi-plus-circle me-1"></i> Add Refill Schedule
          </button>
        </div>
      </div>

      {/* Reminders List */}
      {loading ? (
        <div className="card pharmago-card p-5 text-center">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : reminders.length === 0 ? (
        <div className="card pharmago-card p-5 text-center shadow-sm">
          <div className="p-4 bg-primary-subtle text-primary rounded-circle d-inline-block mx-auto mb-3" style={{ width: '80px', height: '80px', fontSize: '2rem' }}>
            <i className="bi bi-alarm"></i>
          </div>
          <h4 className="fw-bold mb-2">No Active Medication Reminders</h4>
          <p className="text-muted small mb-4">Set up a reminder for your daily vitamins, blood pressure medicines, or ongoing therapies.</p>
          <div>
            <button onClick={() => setShowAddModal(true)} className="btn btn-pharmago rounded-pill px-4">
              Create First Refill Reminder
            </button>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {reminders.map((r) => (
            <div key={r.id} className="col-lg-6">
              <div className="card pharmago-card p-4 h-100 shadow-sm">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <span className={`badge ${r.status === 'active' ? 'bg-success' : 'bg-secondary'} me-2`}>
                      {r.status.toUpperCase()}
                    </span>
                    <span className="badge bg-light text-dark border">{r.frequency}</span>
                    <h5 className="fw-bold text-dark mt-2 mb-0">{r.medication_name}</h5>
                    <small className="text-muted">{r.dosage}</small>
                  </div>
                  <div className="p-2 bg-light rounded-circle text-primary fs-4">
                    <i className="bi bi-capsule-pill"></i>
                  </div>
                </div>

                <div className="p-3 rounded-3 bg-light border mb-3 small">
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Daily Reminder Time:</span>
                    <strong><i className="bi bi-clock me-1 text-primary"></i>{r.reminder_time}</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Next Refill Date:</span>
                    <strong className="text-danger"><i className="bi bi-calendar-event me-1"></i>{r.next_refill_date ? new Date(r.next_refill_date).toLocaleDateString() : 'Scheduled'}</strong>
                  </div>
                  {r.notification_notes && (
                    <div className="mt-2 pt-2 border-top text-secondary fst-italic">
                      "{r.notification_notes}"
                    </div>
                  )}
                </div>

                <div className="mt-auto d-flex justify-content-between align-items-center pt-2 border-top">
                  <div className="d-flex gap-2">
                    <button
                      onClick={() => toggleStatus(r.id, r.status)}
                      className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                    >
                      {r.status === 'active' ? 'Pause' : 'Resume'}
                    </button>
                    <button
                      onClick={() => handleDelete(r.id)}
                      className="btn btn-sm text-danger p-1"
                      title="Delete Reminder"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>

                  <button
                    onClick={() => handleOrderRefill(r)}
                    className="btn btn-sm btn-pharmago rounded-pill px-3"
                  >
                    <i className="bi bi-cart-plus me-1"></i> 1-Click Refill
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Reminder Modal */}
      {showAddModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom py-3">
                <h5 className="modal-title fw-bold">Set Medication Refill Reminder</h5>
                <button type="button" className="btn-close" onClick={() => setShowAddModal(false)}></button>
              </div>

              <form onSubmit={handleCreateReminder}>
                <div className="modal-body p-4 d-flex flex-column gap-3">
                  <div>
                    <label className="form-label small fw-semibold">Select Medication *</label>
                    <select className="form-select form-select-sm" value={formData.product_id} onChange={handleProductSelect} required>
                      <option value="">Select a medicine from catalog...</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} ({p.dosage_form})</option>
                      ))}
                    </select>
                  </div>

                  <div className="row g-2">
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold">Dosage *</label>
                      <input
                        type="text"
                        name="dosage"
                        className="form-control form-control-sm"
                        placeholder="e.g. 1 Tablet"
                        value={formData.dosage}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold">Frequency *</label>
                      <select
                        name="frequency"
                        className="form-select form-select-sm"
                        value={formData.frequency}
                        onChange={handleChange}
                      >
                        <option value="Once Daily">Once Daily</option>
                        <option value="Twice Daily (BID)">Twice Daily (BID)</option>
                        <option value="Three Times Daily (TID)">Three Times Daily (TID)</option>
                        <option value="Weekly">Weekly</option>
                        <option value="As Needed (PRN)">As Needed (PRN)</option>
                      </select>
                    </div>
                  </div>

                  <div className="row g-2">
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold">Daily Reminder Time *</label>
                      <input
                        type="time"
                        name="reminder_time"
                        className="form-control form-control-sm"
                        value={formData.reminder_time}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold">Next Refill Date</label>
                      <input
                        type="date"
                        name="next_refill_date"
                        className="form-control form-control-sm"
                        value={formData.next_refill_date}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Instructions / Notes</label>
                    <input
                      type="text"
                      name="notification_notes"
                      className="form-control form-control-sm"
                      placeholder="e.g. Take after breakfast with water"
                      value={formData.notification_notes}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="modal-footer border-top py-2">
                  <button type="button" className="btn btn-light rounded-pill btn-sm" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-pharmago rounded-pill btn-sm px-4">
                    Save Schedule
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

export default RefillReminders;
