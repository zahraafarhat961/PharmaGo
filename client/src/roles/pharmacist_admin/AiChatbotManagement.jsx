import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const AiChatbotManagement = () => {
  const [knowledgeList, setKnowledgeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [form, setForm] = useState({
    category: 'General',
    trigger_keywords: '',
    question_intent: '',
    response_content: '',
    suggested_links: [
      { title: 'Browse Catalog', url: '/products' }
    ],
    is_active: 1
  });

  const fetchKnowledge = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/ai/knowledge');
      if (res.data.success) {
        setKnowledgeList(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching AI knowledge:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKnowledge();
  }, []);

  const openAdd = () => {
    setEditingItem(null);
    setForm({
      category: 'General',
      trigger_keywords: '',
      question_intent: '',
      response_content: '',
      suggested_links: [{ title: 'Browse Products', url: '/products' }],
      is_active: 1
    });
    setShowAddModal(true);
  };

  const handleLinkChange = (index, field, value) => {
    const updated = [...form.suggested_links];
    updated[index][field] = value;
    setForm({ ...form, suggested_links: updated });
  };

  const addLink = () => {
    setForm({
      ...form,
      suggested_links: [...form.suggested_links, { title: '', url: '' }]
    });
  };

  const removeLink = (index) => {
    setForm({
      ...form,
      suggested_links: form.suggested_links.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/admin/ai/knowledge/${editingItem.id}`, form);
      } else {
        await api.post('/admin/ai/knowledge', form);
      }
      setShowAddModal(false);
      fetchKnowledge();
    } catch (err) {
      alert('Failed to save AI rule.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this AI knowledge rule?')) return;
    try {
      await api.delete(`/admin/ai/knowledge/${id}`);
      fetchKnowledge();
    } catch (err) {
      alert('Failed to delete rule.');
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <span className="badge bg-white text-dark px-3 py-1 rounded-pill fw-bold mb-2">AI Knowledge Base</span>
            <h3 className="fw-bold mb-1">AI Chatbot Management</h3>
            <p className="text-white-50 mb-0 small">
              Train the virtual pharmacy assistant with clinical guidance, trigger keywords, intent matching, and navigation links.
            </p>
          </div>
          <button onClick={openAdd} className="btn btn-light rounded-pill px-4 fw-bold text-dark btn-sm">
            <i className="bi bi-plus-circle me-1 text-primary"></i> Add Knowledge Rule
          </button>
        </div>
      </div>

      {/* Rules Table */}
      <div className="card pharmago-card p-4 shadow-sm">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {knowledgeList.map((item) => (
              <div key={item.id} className="p-3 rounded bg-light border">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <span className="badge bg-primary-subtle text-primary border me-2">{item.category}</span>
                    <strong className="text-dark fs-6">{item.question_intent}</strong>
                    <div className="text-muted small mt-1">
                      <i className="bi bi-key-fill text-warning me-1"></i>
                      <strong>Keywords:</strong> {item.trigger_keywords}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="btn btn-sm btn-outline-danger py-0 px-2"
                    title="Delete Rule"
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                </div>

                <div className="p-3 rounded bg-white border small text-secondary my-2">
                  <div style={{ whiteSpace: 'pre-line' }}>{item.response_content}</div>
                </div>

                {item.suggested_links && item.suggested_links.length > 0 && (
                  <div className="d-flex gap-2 flex-wrap mt-2">
                    <small className="text-muted fw-semibold">Suggested Links:</small>
                    {item.suggested_links.map((link, lIdx) => (
                      <span key={lIdx} className="badge bg-light text-dark border small">
                        {link.title} ({link.url})
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showAddModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom py-3">
                <h5 className="modal-title fw-bold">Configure AI Knowledge Rule</h5>
                <button type="button" className="btn-close" onClick={() => setShowAddModal(false)}></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4 d-flex flex-column gap-3">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Category *</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="e.g. Prescriptions, Refills, Delivery"
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">User Intent Summary *</label>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="e.g. How to place an order online"
                        value={form.question_intent}
                        onChange={(e) => setForm({ ...form, question_intent: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Trigger Keywords (Comma separated) *</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="e.g. order, buy, cart, purchase, delivery"
                      value={form.trigger_keywords}
                      onChange={(e) => setForm({ ...form, trigger_keywords: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">AI Assistant Response Copy *</label>
                    <textarea
                      rows="4"
                      className="form-control form-control-sm"
                      placeholder="Enter clinical advice or navigation guidance..."
                      value={form.response_content}
                      onChange={(e) => setForm({ ...form, response_content: e.target.value })}
                      required
                    ></textarea>
                  </div>

                  {/* Links */}
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <label className="form-label small fw-semibold mb-0">Attached Navigation Links</label>
                      <button type="button" onClick={addLink} className="btn btn-sm btn-outline-primary py-0 px-2">
                        + Add Link
                      </button>
                    </div>

                    <div className="d-flex flex-column gap-2">
                      {form.suggested_links.map((link, lIdx) => (
                        <div key={lIdx} className="row g-2 align-items-center bg-light p-2 rounded border">
                          <div className="col-5">
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Button Title (e.g. Browse Products)"
                              value={link.title}
                              onChange={(e) => handleLinkChange(lIdx, 'title', e.target.value)}
                              required
                            />
                          </div>
                          <div className="col-6">
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="URL path (e.g. /products)"
                              value={link.url}
                              onChange={(e) => handleLinkChange(lIdx, 'url', e.target.value)}
                              required
                            />
                          </div>
                          <div className="col-1 text-end">
                            <button
                              type="button"
                              onClick={() => removeLink(lIdx)}
                              className="btn btn-sm text-danger p-0"
                            >
                              <i className="bi bi-x-circle"></i>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top py-2">
                  <button type="button" className="btn btn-sm btn-light" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-sm btn-pharmago px-4 rounded-pill">
                    Save AI Rule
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

export default AiChatbotManagement;
