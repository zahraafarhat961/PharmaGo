import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const WebsiteContentManagement = () => {
  const [activeTab, setActiveTab] = useState('messages'); // default to 'messages'
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  // Message reply
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [replyText, setReplyText] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const mRes = await api.get('/admin/messages');
      if (mRes.data.success) setMessages(mRes.data.data);
    } catch (err) {
      console.error('Error fetching CMS data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!selectedMessage) return;
    try {
      await api.put(`/admin/messages/${selectedMessage.id}/reply`, {
        admin_reply: replyText,
        status: 'Answered'
      });
      setSelectedMessage(null);
      setReplyText('');
      fetchData();
      alert('Reply sent and status marked as Answered.');
    } catch (err) {
      alert('Failed to send reply.');
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <h3 className="fw-bold mb-1">Website Content & Inquiries Management</h3>
        <p className="text-white-50 mb-0 small">
          Review customer inquiries, contact form messages, and manage communication responses.
        </p>
      </div>

      {/* Tabs */}
      <div className="d-flex gap-2">
        <button
          onClick={() => setActiveTab('messages')}
          className={`btn rounded-pill px-4 btn-sm fw-semibold ${activeTab === 'messages' ? 'btn-pharmago' : 'btn-light border'}`}
        >
          <i className="bi bi-envelope me-1"></i> Patient Inquiries & Messages ({messages.length})
        </button>
        <button
          onClick={() => setActiveTab('services')}
          className={`btn rounded-pill px-4 btn-sm fw-semibold ${activeTab === 'services' ? 'btn-pharmago' : 'btn-light border'}`}
        >
          <i className="bi bi-grid me-1"></i> Services (Discontinued)
        </button>
      </div>

      {loading ? (
        <div className="card pharmago-card p-5 text-center">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : activeTab === 'services' ? (
        <div className="card pharmago-card p-5 text-center shadow-sm">
          <div className="p-3 bg-info-subtle text-info rounded-circle d-inline-block mx-auto mb-3" style={{ width: '60px', height: '60px', fontSize: '1.5rem' }}>
            <i className="bi bi-info-circle"></i>
          </div>
          <h5 className="fw-bold mb-2">Services Entity Removed</h5>
          <p className="text-muted small col-md-6 mx-auto mb-0">
            The database table <code>services</code> has been removed completely as required by the schema specification.
          </p>
        </div>
      ) : (
        /* Messages Table */
        <div className="card pharmago-card p-4 shadow-sm">
          <h5 className="fw-bold mb-3">Customer Contact & Inquiries</h5>
          {messages.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-inbox fs-1 d-block mb-2"></i>
              <h6>No Messages or Inquiries Received</h6>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead className="table-light">
                  <tr>
                    <th>From</th>
                    <th>Contact</th>
                    <th>Subject</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {messages.map((m) => (
                    <tr key={m.id}>
                      <td className="fw-bold">{m.name || 'Guest User'}</td>
                      <td>
                        <div>{m.email}</div>
                        <small className="text-muted">{m.phone || 'No phone'}</small>
                      </td>
                      <td>
                        <strong className="d-block">{m.subject}</strong>
                        <span className="text-muted text-truncate d-block" style={{ maxWidth: '300px' }}>
                          {m.message}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${m.status === 'Answered' ? 'bg-success' : 'bg-warning text-dark'}`}>
                          {m.status}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => {
                            setSelectedMessage(m);
                            setReplyText(m.admin_reply || '');
                          }}
                          className="btn btn-sm btn-outline-primary rounded-pill px-3"
                        >
                          {m.admin_reply ? 'View / Edit Reply' : 'Reply'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Reply Message Modal */}
      {selectedMessage && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom py-3">
                <h5 className="modal-title fw-bold">Inquiry Response: {selectedMessage.subject}</h5>
                <button type="button" className="btn-close" onClick={() => setSelectedMessage(null)}></button>
              </div>

              <form onSubmit={handleReplySubmit}>
                <div className="modal-body p-4 d-flex flex-column gap-3">
                  <div className="p-3 bg-light rounded-3 border small">
                    <div className="text-muted mb-1">
                      From: <strong>{selectedMessage.name}</strong> ({selectedMessage.email})
                    </div>
                    <div className="fw-semibold text-dark">{selectedMessage.message}</div>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Pharmacist Response *</label>
                    <textarea
                      rows="4"
                      className="form-control form-control-sm"
                      placeholder="Type clinical advice or response here..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      required
                    ></textarea>
                  </div>
                </div>

                <div className="modal-footer border-top py-2">
                  <button type="button" className="btn btn-sm btn-light" onClick={() => setSelectedMessage(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-sm btn-pharmago px-4 rounded-pill">
                    Send Response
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

export default WebsiteContentManagement;
