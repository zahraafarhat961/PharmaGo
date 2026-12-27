import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const PharmacistConsultation = () => {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedConsultation, setSelectedConsultation] = useState(null);

  const [formData, setFormData] = useState({
    subject: '',
    question: '',
    urgency: 'Medium'
  });

  const fetchConsultations = async () => {
    try {
      const res = await api.get('/customer/consultations');
      if (res.data.success) {
        setConsultations(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching consultations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConsultations();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/customer/consultations', formData);
      if (res.data.success) {
        setShowNewModal(false);
        fetchConsultations();
        setFormData({ subject: '', question: '', urgency: 'Medium' });
      }
    } catch (err) {
      alert('Failed to submit question.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <span className="badge bg-white text-dark px-3 py-1 rounded-pill fw-bold mb-2">Licensed Clinical Advice</span>
            <h3 className="fw-bold mb-1">Pharmacist Consultation</h3>
            <p className="text-white-50 mb-0 small">
              Ask private clinical questions regarding your medicines, drug interactions, side effects, or alternative treatments.
            </p>
          </div>
          <button
            onClick={() => setShowNewModal(true)}
            className="btn btn-light rounded-pill px-4 fw-bold text-dark shadow-sm"
          >
            <i className="bi bi-chat-heart me-1 text-primary"></i> Ask a Pharmacist
          </button>
        </div>
      </div>

      {/* Consultations List */}
      {loading ? (
        <div className="card pharmago-card p-5 text-center">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2 text-muted small">Loading consultations...</p>
        </div>
      ) : consultations.length === 0 ? (
        <div className="card pharmago-card p-5 text-center shadow-sm">
          <i className="bi bi-chat-left-dots fs-1 text-muted mb-2"></i>
          <h5 className="fw-bold">No Consultations Yet</h5>
          <p className="text-muted small mb-4">Have questions about your prescription or OTC medication? Submit your query to our clinical staff.</p>
          <div>
            <button onClick={() => setShowNewModal(true)} className="btn btn-pharmago rounded-pill px-4">
              Submit Your First Medical Question
            </button>
          </div>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {consultations.map((c) => (
            <div key={c.id} className="card pharmago-card p-4 shadow-sm">
              <div className="d-flex justify-content-between align-items-start mb-2 flex-wrap gap-2">
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <span className={`badge ${
                      c.status === 'Answered' ? 'bg-success' :
                      c.status === 'In Review' ? 'bg-info' : 'bg-warning text-dark'
                    }`}>
                      {c.status}
                    </span>
                    <span className={`badge ${
                      c.urgency === 'High' ? 'bg-danger' :
                      c.urgency === 'Medium' ? 'bg-secondary' : 'bg-light text-dark border'
                    }`}>
                      {c.urgency} Urgency
                    </span>
                    <small className="text-muted">{c.created_at ? new Date(c.created_at).toLocaleString() : `#${c.id}`}</small>
                  </div>
                  <h5 className="fw-bold mb-1 text-dark">{c.subject}</h5>
                </div>

                {c.pharmacist_reply && (
                  <button
                    onClick={() => setSelectedConsultation(c)}
                    className="btn btn-sm btn-outline-success rounded-pill px-3"
                  >
                    <i className="bi bi-eye me-1"></i> Read Reply
                  </button>
                )}
              </div>

              <div className="p-3 rounded bg-light border small text-secondary mb-3">
                <strong className="text-dark d-block mb-1">Your Question:</strong>
                {c.question}
              </div>

              {c.pharmacist_reply ? (
                <div className="p-3 rounded bg-success-subtle border border-success-subtle text-dark small">
                  <div className="d-flex align-items-center justify-content-between mb-1">
                    <strong className="text-success d-flex align-items-center gap-1">
                      <i className="bi bi-patch-check-fill"></i> Pharmacist Reply ({c.pharmacist_name || 'Clinical Staff'}):
                    </strong>
                    <small className="text-muted">Replied {new Date(c.replied_at).toLocaleDateString()}</small>
                  </div>
                  <div style={{ whiteSpace: 'pre-line' }}>{c.pharmacist_reply}</div>
                </div>
              ) : (
                <div className="small text-muted d-flex align-items-center gap-2">
                  <span className="spinner-grow spinner-grow-sm text-warning" role="status"></span>
                  <span>A licensed clinical pharmacist is reviewing your question. Expected reply within 30-60 minutes.</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* New Consultation Modal */}
      {showNewModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom py-3">
                <h5 className="modal-title fw-bold">Ask a Clinical Pharmacist</h5>
                <button type="button" className="btn-close" onClick={() => setShowNewModal(false)}></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4 d-flex flex-column gap-3">
                  <div>
                    <label className="form-label small fw-semibold">Subject / Medicine Name *</label>
                    <input
                      type="text"
                      name="subject"
                      className="form-control form-control-sm"
                      placeholder="e.g. Taking Augmentin with Blood Pressure medication"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Urgency Level</label>
                    <select
                      name="urgency"
                      className="form-select form-select-sm"
                      value={formData.urgency}
                      onChange={handleChange}
                    >
                      <option value="Low">Low - General inquiry</option>
                      <option value="Medium">Medium - Current prescription question</option>
                      <option value="High">High - Experiencing mild side effects / dose missed</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Describe Your Medical Question *</label>
                    <textarea
                      rows="4"
                      name="question"
                      className="form-control form-control-sm"
                      placeholder="Include current symptoms, other medications taken, or doubts about proper dosage..."
                      value={formData.question}
                      onChange={handleChange}
                      required
                    ></textarea>
                  </div>

                  <div className="p-2 rounded bg-danger-subtle text-danger small">
                    <i className="bi bi-exclamation-triangle-fill me-1"></i>
                    <strong>Emergency:</strong> If you are experiencing severe breathing issues, acute pain, or sudden allergic swelling, call 112 immediately.
                  </div>
                </div>

                <div className="modal-footer border-top py-2">
                  <button type="button" className="btn btn-sm btn-light" onClick={() => setShowNewModal(false)}>
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-sm btn-pharmago px-4 rounded-pill"
                    disabled={submitting}
                  >
                    {submitting ? 'Submitting Question...' : 'Submit to Pharmacist'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Selected Consultation View Modal */}
      {selectedConsultation && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom py-3">
                <h5 className="modal-title fw-bold">{selectedConsultation.subject}</h5>
                <button type="button" className="btn-close" onClick={() => setSelectedConsultation(null)}></button>
              </div>

              <div className="modal-body p-4">
                <div className="mb-3">
                  <small className="text-muted d-block mb-1">Your Question:</small>
                  <div className="p-3 rounded bg-light border small">{selectedConsultation.question}</div>
                </div>

                <div className="p-3 rounded bg-success-subtle border border-success-subtle small text-dark">
                  <strong className="text-success d-block mb-2">
                    <i className="bi bi-patch-check-fill me-1"></i> Official Pharmacist Advice:
                  </strong>
                  <div style={{ whiteSpace: 'pre-line' }}>{selectedConsultation.pharmacist_reply}</div>
                  <div className="mt-3 pt-2 border-top border-success-subtle text-muted d-flex justify-content-between" style={{ fontSize: '0.75rem' }}>
                    <span>Reviewed by: {selectedConsultation.pharmacist_name || 'PharmD Staff'}</span>
                    <span>Date: {new Date(selectedConsultation.replied_at).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="modal-footer border-top py-2">
                <button type="button" className="btn btn-sm btn-secondary rounded-pill px-3" onClick={() => setSelectedConsultation(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PharmacistConsultation;
