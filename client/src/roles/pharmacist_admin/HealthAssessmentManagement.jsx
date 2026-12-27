import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const HealthAssessmentManagement = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);

  const [form, setForm] = useState({
    category: 'General',
    question_text: '',
    risk_weight: 1,
    options: [
      { text: 'Optimal / No Risk', score: 0, risk_flag: 'Low' },
      { text: 'Mild Risk Indicator', score: 1, risk_flag: 'Low' },
      { text: 'Moderate Risk Factor', score: 2, risk_flag: 'Moderate' },
      { text: 'High Risk / Clinical Concern', score: 4, risk_flag: 'High' }
    ],
    is_active: 1
  });

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/health/questions');
      if (res.data.success) {
        setQuestions(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching questions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const openAdd = () => {
    setEditingQuestion(null);
    setForm({
      category: 'General',
      question_text: '',
      risk_weight: 1,
      options: [
        { text: 'Optimal / No Risk', score: 0, risk_flag: 'Low' },
        { text: 'Mild Risk Indicator', score: 1, risk_flag: 'Low' },
        { text: 'Moderate Risk Factor', score: 2, risk_flag: 'Moderate' },
        { text: 'High Risk / Clinical Concern', score: 4, risk_flag: 'High' }
      ],
      is_active: 1
    });
    setShowAddModal(true);
  };

  const handleOptionChange = (index, field, value) => {
    const updated = [...form.options];
    updated[index][field] = field === 'score' ? parseInt(value, 10) : value;
    setForm({ ...form, options: updated });
  };

  const addOption = () => {
    setForm({
      ...form,
      options: [...form.options, { text: '', score: 1, risk_flag: 'Low' }]
    });
  };

  const removeOption = (index) => {
    setForm({
      ...form,
      options: form.options.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingQuestion) {
        await api.put(`/admin/health/questions/${editingQuestion.id}`, form);
      } else {
        await api.post('/admin/health/questions', form);
      }
      setShowAddModal(false);
      fetchQuestions();
    } catch (err) {
      alert('Failed to save health question.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this health screening question?')) return;
    try {
      await api.delete(`/admin/health/questions/${id}`);
      fetchQuestions();
    } catch (err) {
      alert('Failed to delete question.');
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <span className="badge bg-white text-dark px-3 py-1 rounded-pill fw-bold mb-2">Clinical Content Management</span>
            <h3 className="fw-bold mb-1">Health Assessment CMS</h3>
            <p className="text-white-50 mb-0 small">
              Manage clinical questionnaire content, score weightings, and risk categorization parameters for patient screenings.
            </p>
          </div>
          <button onClick={openAdd} className="btn btn-light rounded-pill px-4 fw-bold text-dark btn-sm">
            <i className="bi bi-plus-circle me-1 text-primary"></i> Add Screening Question
          </button>
        </div>
      </div>

      {/* Questions List */}
      <div className="card pharmago-card p-4 shadow-sm">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {questions.map((q, idx) => (
              <div key={q.id} className="p-3 rounded bg-light border">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <span className="badge bg-primary-subtle text-primary border me-2">{q.category}</span>
                    <span className="badge bg-secondary-subtle text-dark border me-2">Weight: {q.risk_weight}</span>
                    <strong className="text-dark fs-6">Q{idx + 1}: {q.question_text}</strong>
                  </div>
                  <button
                    onClick={() => handleDelete(q.id)}
                    className="btn btn-sm btn-outline-danger py-0 px-2"
                    title="Delete Question"
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                </div>

                <div className="row g-2 mt-2">
                  {q.options && q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="col-md-6">
                      <div className="p-2 rounded bg-white border small d-flex justify-content-between">
                        <span>{opt.text}</span>
                        <span className="badge bg-secondary-subtle text-dark">
                          Score: {opt.score} ({opt.risk_flag})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Question Modal */}
      {showAddModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom py-3">
                <h5 className="modal-title fw-bold">Add Health Risk Question</h5>
                <button type="button" className="btn-close" onClick={() => setShowAddModal(false)}></button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="modal-body p-4 d-flex flex-column gap-3">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Clinical Category *</label>
                      <select
                        className="form-select form-select-sm"
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                      >
                        <option value="General">General Wellness</option>
                        <option value="Cardiovascular">Cardiovascular & Blood Pressure</option>
                        <option value="Diabetes">Diabetes & Glycemic</option>
                        <option value="Lifestyle">Lifestyle & Habits</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold">Risk Weight Multiplier (1-5) *</label>
                      <input
                        type="number"
                        min="1"
                        max="5"
                        className="form-control form-control-sm"
                        value={form.risk_weight}
                        onChange={(e) => setForm({ ...form, risk_weight: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Question Text *</label>
                    <textarea
                      rows="2"
                      className="form-control form-control-sm"
                      placeholder="e.g. Do you experience shortness of breath during regular walking?"
                      value={form.question_text}
                      onChange={(e) => setForm({ ...form, question_text: e.target.value })}
                      required
                    ></textarea>
                  </div>

                  {/* Options Builder */}
                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <label className="form-label small fw-semibold mb-0">Answer Options & Scores</label>
                      <button type="button" onClick={addOption} className="btn btn-sm btn-outline-primary py-0 px-2">
                        + Add Option
                      </button>
                    </div>

                    <div className="d-flex flex-column gap-2">
                      {form.options.map((opt, oIdx) => (
                        <div key={oIdx} className="row g-2 align-items-center bg-light p-2 rounded border">
                          <div className="col-6">
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              placeholder="Option text..."
                              value={opt.text}
                              onChange={(e) => handleOptionChange(oIdx, 'text', e.target.value)}
                              required
                            />
                          </div>
                          <div className="col-3">
                            <input
                              type="number"
                              className="form-control form-control-sm"
                              placeholder="Score"
                              value={opt.score}
                              onChange={(e) => handleOptionChange(oIdx, 'score', e.target.value)}
                              required
                            />
                          </div>
                          <div className="col-2">
                            <select
                              className="form-select form-select-sm"
                              value={opt.risk_flag}
                              onChange={(e) => handleOptionChange(oIdx, 'risk_flag', e.target.value)}
                            >
                              <option value="Low">Low</option>
                              <option value="Moderate">Moderate</option>
                              <option value="High">High</option>
                            </select>
                          </div>
                          <div className="col-1 text-end">
                            <button
                              type="button"
                              onClick={() => removeOption(oIdx)}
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
                    Save Question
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

export default HealthAssessmentManagement;
