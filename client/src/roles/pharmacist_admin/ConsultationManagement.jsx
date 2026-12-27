import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const ConsultationManagement = () => {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [statusVal, setStatusVal] = useState('Answered');
  const [submitting, setSubmitting] = useState(false);

  const fetchConsultations = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/consultations');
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

  const openReplyModal = (c) => {
    setSelectedConsultation(c);
    setReplyText(c.pharmacist_reply || '');
    setStatusVal(c.status === 'Open' ? 'Answered' : c.status);
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedConsultation) return;

    setSubmitting(true);
    try {
      await api.put(`/admin/consultations/${selectedConsultation.id}/reply`, {
        pharmacist_reply: replyText.trim(),
        status: statusVal
      });
      setSelectedConsultation(null);
      fetchConsultations();
    } catch (err) {
      alert('Failed to send consultation response.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <h3 className="fw-bold mb-1">Consultation & Messaging Management</h3>
        <p className="text-white-50 mb-0 small">
          Clinical communication inbox for answering patient medical queries, medication counseling, and drug interactions.
        </p>
      </div>

      {/* Consultations Table */}
      <div className="card pharmago-card p-4 shadow-sm">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        ) : consultations.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-chat-heart fs-1 d-block mb-2"></i>
            <h6>Consultation Inbox is Empty</h6>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Status</th>
                  <th>Urgency</th>
                  <th>Patient</th>
                  <th>Subject</th>
                  <th>Submitted At</th>
                  <th>Answered By</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {consultations.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <span className={`badge ${
                        c.status === 'Answered' ? 'bg-success' :
                        c.status === 'Closed' ? 'bg-secondary' : 'bg-warning text-dark'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${
                        c.urgency === 'High' ? 'bg-danger' :
                        c.urgency === 'Medium' ? 'bg-secondary' : 'bg-light text-dark border'
                      }`}>
                        {c.urgency}
                      </span>
                    </td>
                    <td>
                      <strong className="text-dark d-block">{c.customer_name}</strong>
                      <small className="text-muted">{c.customer_phone}</small>
                    </td>
                    <td>
                      <strong className="text-dark">{c.subject}</strong>
                      <div className="text-muted text-truncate" style={{ maxWidth: '250px' }}>
                        {c.question}
                      </div>
                    </td>
                    <td className="text-muted">{c.created_at ? new Date(c.created_at).toLocaleString() : `#${c.id}`}</td>
                    <td>{c.answered_by_name || '-'}</td>
                    <td>
                      <button
                        onClick={() => openReplyModal(c)}
                        className="btn btn-sm btn-pharmago rounded-pill px-3"
                      >
                        {c.status === 'Answered' ? 'Edit Reply' : 'Answer'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reply Modal */}
      {selectedConsultation && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom py-3">
                <h5 className="modal-title fw-bold">Reply to Patient: {selectedConsultation.subject}</h5>
                <button type="button" className="btn-close" onClick={() => setSelectedConsultation(null)}></button>
              </div>

              <form onSubmit={handleSendReply}>
                <div className="modal-body p-4 d-flex flex-column gap-3">
                  <div className="p-3 rounded bg-light border small">
                    <div className="d-flex justify-content-between mb-1">
                      <strong className="text-dark">{selectedConsultation.customer_name} asked:</strong>
                      <span className="text-muted">{selectedConsultation.created_at ? new Date(selectedConsultation.created_at).toLocaleString() : `#${selectedConsultation.id}`}</span>
                    </div>
                    <div className="text-secondary" style={{ whiteSpace: 'pre-line' }}>{selectedConsultation.question}</div>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Pharmacist Clinical Response *</label>
                    <textarea
                      rows="6"
                      className="form-control form-control-sm"
                      placeholder="Type your professional clinical recommendation, dosage instruction, or advice..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      required
                    ></textarea>
                  </div>

                  <div className="row g-2">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Consultation Status</label>
                      <select
                        className="form-select form-select-sm"
                        value={statusVal}
                        onChange={(e) => setStatusVal(e.target.value)}
                      >
                        <option value="Answered">Answered</option>
                        <option value="In Review">In Review</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top py-2">
                  <button type="button" className="btn btn-sm btn-light" onClick={() => setSelectedConsultation(null)}>
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-sm btn-pharmago px-4 rounded-pill"
                    disabled={submitting}
                  >
                    {submitting ? 'Recording Reply...' : 'Send Clinical Advice'}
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

export default ConsultationManagement;
