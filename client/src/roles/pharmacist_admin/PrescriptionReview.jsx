import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const PrescriptionReview = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [pharmacistNotes, setPharmacistNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchPrescriptions = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/prescriptions?status=${statusFilter}`);
      if (res.data.success) {
        setPrescriptions(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching prescriptions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, [statusFilter]);

  const openReviewModal = (p) => {
    setSelectedPrescription(p);
    setPharmacistNotes(p.pharmacist_notes || '');
  };

  const handleReviewAction = async (decision) => {
    if (!selectedPrescription) return;
    setSubmitting(true);
    try {
      await api.put(`/admin/prescriptions/${selectedPrescription.id}/review`, {
        status: decision, // 'Approved' or 'Rejected'
        pharmacist_notes: pharmacistNotes
      });
      setSelectedPrescription(null);
      fetchPrescriptions();
    } catch (err) {
      alert('Failed to update prescription review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <h3 className="fw-bold mb-1">Prescription Review & Clinical Approval</h3>
        <p className="text-white-50 mb-0 small">
          Review uploaded medical scripts for validity, clinical appropriateness, dosage calculations, and drug interactions.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="card pharmago-card p-3 shadow-sm d-flex flex-row gap-2">
        <button
          onClick={() => setStatusFilter('Pending')}
          className={`btn btn-sm rounded-pill px-4 ${statusFilter === 'Pending' ? 'btn-danger fw-bold' : 'btn-outline-secondary'}`}
        >
          <i className="bi bi-clock-history me-1"></i> Pending Verification
        </button>
        <button
          onClick={() => setStatusFilter('Approved')}
          className={`btn btn-sm rounded-pill px-4 ${statusFilter === 'Approved' ? 'btn-success fw-bold' : 'btn-outline-secondary'}`}
        >
          <i className="bi bi-check-circle me-1"></i> Approved
        </button>
        <button
          onClick={() => setStatusFilter('Rejected')}
          className={`btn btn-sm rounded-pill px-4 ${statusFilter === 'Rejected' ? 'btn-dark fw-bold' : 'btn-outline-secondary'}`}
        >
          <i className="bi bi-x-circle me-1"></i> Rejected
        </button>
        <button
          onClick={() => setStatusFilter('')}
          className={`btn btn-sm rounded-pill px-4 ${statusFilter === '' ? 'btn-pharmago' : 'btn-outline-secondary'}`}
        >
          All Prescriptions
        </button>
      </div>

      {/* Prescriptions Queue */}
      <div className="card pharmago-card p-4 shadow-sm">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-file-earmark-check fs-1 d-block mb-2 text-success"></i>
            <h6>No Prescriptions in {statusFilter || 'Current'} Queue</h6>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Prescription ID</th>
                  <th>Customer</th>
                  <th>Order #</th>
                  <th>Doctor / Clinic</th>
                  <th>Submitted At</th>
                  <th>Status</th>
                  <th>Reviewer</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {prescriptions.map((p) => (
                  <tr key={p.id}>
                    <td className="fw-bold">#RX-{p.id}</td>
                    <td>
                      <strong className="text-dark d-block">{p.customer_name}</strong>
                      <small className="text-muted">{p.customer_phone}</small>
                    </td>
                    <td>
                      {p.order_number ? (
                        <span className="badge bg-light text-dark border">{p.order_number}</span>
                      ) : (
                        <span className="text-muted">Direct Upload</span>
                      )}
                    </td>
                    <td>{p.doctor_name || 'Not Specified'}</td>
                    <td className="text-muted">{p.created_at ? new Date(p.created_at).toLocaleString() : 'Recent'}</td>
                    <td>
                      <span className={`badge ${
                        p.status === 'Approved' ? 'bg-success' :
                        p.status === 'Rejected' ? 'bg-danger' : 'bg-warning text-dark'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td>{p.reviewer_name || '-'}</td>
                    <td>
                      <button
                        onClick={() => openReviewModal(p)}
                        className="btn btn-sm btn-pharmago rounded-pill px-3"
                      >
                        Inspect & Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedPrescription && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom py-3">
                <h5 className="modal-title fw-bold">Clinical Review: Prescription #RX-{selectedPrescription.id}</h5>
                <button type="button" className="btn-close" onClick={() => setSelectedPrescription(null)}></button>
              </div>

              <div className="modal-body p-4 d-flex flex-column gap-3">
                <div className="row g-3 small">
                  <div className="col-sm-6">
                    <span className="text-muted d-block">Patient:</span>
                    <strong>{selectedPrescription.customer_name}</strong> ({selectedPrescription.customer_phone})
                  </div>
                  <div className="col-sm-6">
                    <span className="text-muted d-block">Doctor Name:</span>
                    <strong>{selectedPrescription.doctor_name || 'Not provided'}</strong>
                  </div>
                </div>

                {/* Prescription File Preview */}
                <div className="p-3 rounded bg-light border text-center">
                  <span className="text-muted d-block small mb-2">Attached Script Document:</span>
                  <a
                    href={selectedPrescription.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline-primary btn-sm rounded-pill px-4 mb-2"
                  >
                    <i className="bi bi-box-arrow-up-right me-1"></i> Open Document in Full Screen
                  </a>
                  {selectedPrescription.file_url.match(/\.(jpg|jpeg|png|webp)$/i) ? (
                    <img
                      src={selectedPrescription.file_url}
                      alt="Prescription"
                      className="img-fluid rounded border d-block mx-auto mt-2"
                      style={{ maxHeight: '300px' }}
                    />
                  ) : (
                    <div className="p-4 bg-white border rounded small text-muted">
                      <i className="bi bi-file-earmark-pdf fs-1 text-danger d-block mb-1"></i>
                      PDF Document attached. Click above to view.
                    </div>
                  )}
                </div>

                {/* Patient Notes */}
                {selectedPrescription.notes && (
                  <div className="p-2 rounded bg-light small">
                    <strong className="text-dark">Patient's Notes:</strong> {selectedPrescription.notes}
                  </div>
                )}

                {/* Pharmacist Review Feedback */}
                <div>
                  <label className="form-label small fw-semibold">Pharmacist Clinical Notes / Verification Comment</label>
                  <textarea
                    rows="3"
                    className="form-control form-control-sm"
                    placeholder="Enter notes on dosage verification, contraindications checked, or reason if rejected..."
                    value={pharmacistNotes}
                    onChange={(e) => setPharmacistNotes(e.target.value)}
                  ></textarea>
                </div>
              </div>

              <div className="modal-footer border-top py-2 d-flex justify-content-between">
                <button type="button" className="btn btn-sm btn-light" onClick={() => setSelectedPrescription(null)}>
                  Cancel
                </button>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger rounded-pill px-4"
                    onClick={() => handleReviewAction('Rejected')}
                    disabled={submitting}
                  >
                    <i className="bi bi-x-circle me-1"></i> Reject Script
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-success rounded-pill px-4"
                    onClick={() => handleReviewAction('Approved')}
                    disabled={submitting}
                  >
                    <i className="bi bi-check-circle me-1"></i> Approve Prescription
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrescriptionReview;
