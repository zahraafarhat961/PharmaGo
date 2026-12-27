import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const CheckYourHealth = () => {
  const [activeTab, setActiveTab] = useState('calculator'); // 'calculator', 'history'
  const [questions, setQuestions] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [heightCm, setHeightCm] = useState('170');
  const [weightKg, setWeightKg] = useState('70');
  const [diastolicBp, setDiastolicBp] = useState('80');
  const [answers, setAnswers] = useState({});

  // Calculation Result & AI Notification
  const [results, setResults] = useState(null);
  const [bpAlert, setBpAlert] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [qRes, hRes] = await Promise.all([
          api.get('/customer/health/questions'),
          api.get('/customer/health/assessments')
        ]);
        if (qRes.data.success) setQuestions(qRes.data.data);
        if (hRes.data.success) setHistory(hRes.data.data);
      } catch (err) {
        console.error('Error fetching health screening data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Live BMI calculation
  const liveBmi = (() => {
    const h = parseFloat(heightCm) / 100;
    const w = parseFloat(weightKg);
    if (h > 0 && w > 0) {
      return (w / (h * h)).toFixed(1);
    }
    return 0;
  })();

  const liveBmiCategory = (() => {
    const bmi = parseFloat(liveBmi);
    if (bmi <= 0) return 'Enter values';
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25.0) return 'Normal Weight';
    if (bmi < 30.0) return 'Overweight';
    return 'Obesity';
  })();

  const handleOptionSelect = (qId, option, questionText) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: { ...option, question_id: qId, question_text: questionText }
    }));
  };

  const handleAssessmentSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formattedAnswers = Object.values(answers);
      const payload = {
        height_cm: heightCm,
        weight_kg: weightKg,
        diastolic_bp: diastolicBp,
        answers: formattedAnswers
      };

      const res = await api.post('/customer/health/assessments', payload);
      if (res.data.success) {
        setResults(res.data.data);
        if (res.data.data.is_abnormal_bp && res.data.data.ai_notification) {
          setBpAlert(res.data.data.ai_notification);
          window.dispatchEvent(
            new CustomEvent('pharmago-ai-alert', { detail: res.data.data.ai_notification })
          );
        } else {
          setBpAlert(null);
        }
        // Refresh history
        const hRes = await api.get('/customer/health/assessments');
        if (hRes.data.success) setHistory(hRes.data.data);
        window.scrollTo({ top: 300, behavior: 'smooth' });
      }
    } catch (err) {
      alert('Failed to submit assessment. Please check inputs.');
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
            <span className="badge bg-warning text-dark px-3 py-1 rounded-pill fw-bold mb-2">Clinical Screening</span>
            <h3 className="fw-bold mb-1">Check Your Health Assessment</h3>
            <p className="text-white-50 mb-0 small">
              Calculate your Body Mass Index (BMI), evaluate diastolic blood pressure, and record clinical screening records.
            </p>
          </div>
          <div className="btn-group bg-white rounded-pill p-1 shadow-sm">
            <button
              onClick={() => setActiveTab('calculator')}
              className={`btn btn-sm rounded-pill px-3 fw-semibold ${activeTab === 'calculator' ? 'btn-pharmago' : 'btn-light text-secondary'}`}
            >
              <i className="bi bi-calculator me-1"></i> Health Tools & Survey
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`btn btn-sm rounded-pill px-3 fw-semibold ${activeTab === 'history' ? 'btn-pharmago' : 'btn-light text-secondary'}`}
            >
              <i className="bi bi-clock-history me-1"></i> Past Screenings ({history.length})
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="card pharmago-card p-5 text-center">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : activeTab === 'history' ? (
        /* History View */
        <div className="card pharmago-card p-4 shadow-sm">
          <h5 className="fw-bold mb-3">Your Historical Health Screenings</h5>
          {history.length === 0 ? (
            <div className="p-5 text-center text-muted">
              <i className="bi bi-journal-medical fs-1 mb-2 d-block"></i>
              <p>No screening records saved yet. Complete an assessment below to track your trends.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle small">
                <thead className="table-light">
                  <tr>
                    <th>Date</th>
                    <th>Height & Weight</th>
                    <th>BMI Score</th>
                    <th>Diastolic BP</th>
                    <th>Risk Score</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((h) => {
                    const hDate = h.date ? new Date(h.date).toLocaleDateString() : 'Recent';
                    return (
                      <tr key={h.id}>
                        <td className="fw-semibold">{hDate}</td>
                        <td>{h.height_cm} cm / {h.weight_kg} kg</td>
                        <td>
                          <strong>{h.bmi_score || 'N/A'}</strong> ({h.bmi_category || 'N/A'})
                        </td>
                        <td>{h.diastolic_bp ? `${h.diastolic_bp} mmHg` : 'N/A'}</td>
                        <td>
                          <span className="badge bg-primary">
                            {h.risk_score} pts
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Assessment & Calculators Form */
        <form onSubmit={handleAssessmentSubmit} className="d-flex flex-column gap-4">
          {/* Section 1: BMI Calculator */}
          <div className="card pharmago-card p-4 shadow-sm">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="p-2 bg-primary-subtle text-primary rounded-circle"><i className="bi bi-calculator-fill fs-5"></i></span>
              <h5 className="fw-bold mb-0">1. Body Mass Index (BMI) Calculator</h5>
            </div>
            <p className="text-muted small mb-4">
              BMI evaluates body mass based on height and weight. Use the sliders or enter numbers to calculate live.
            </p>

            <div className="row g-4 align-items-center">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Height: <strong className="text-primary">{heightCm} cm</strong></label>
                <input
                  type="range"
                  className="form-range"
                  min="120"
                  max="220"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                />
                <input
                  type="number"
                  className="form-control form-control-sm mt-1"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  placeholder="Height in cm"
                  required
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-semibold">Weight: <strong className="text-primary">{weightKg} kg</strong></label>
                <input
                  type="range"
                  className="form-range"
                  min="35"
                  max="180"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                />
                <input
                  type="number"
                  className="form-control form-control-sm mt-1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="Weight in kg"
                  required
                />
              </div>

              {/* Live BMI Output Box */}
              <div className="col-md-4 text-center">
                <div className="p-3 rounded-4 bg-light border">
                  <small className="text-muted d-block text-uppercase fw-semibold">Calculated BMI</small>
                  <div className="fs-1 fw-bold text-primary my-1">{liveBmi}</div>
                  <span className={`badge px-3 py-1 ${
                    liveBmiCategory === 'Normal Weight' ? 'bg-success' :
                    liveBmiCategory === 'Overweight' ? 'bg-warning text-dark' :
                    liveBmiCategory === 'Obesity' ? 'bg-danger' : 'bg-info text-dark'
                  }`}>
                    {liveBmiCategory}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Diastolic Blood Pressure Diagnostic Information */}
          <div className="card pharmago-card p-4 shadow-sm">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="p-2 bg-danger-subtle text-danger rounded-circle"><i className="bi bi-activity fs-5"></i></span>
              <h5 className="fw-bold mb-0">2. Diastolic Blood Pressure Information</h5>
            </div>
            <p className="text-muted small mb-4">
              Enter your recent diastolic blood pressure reading (lower number, mmHg).
            </p>

            <div className="row g-4">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Diastolic BP (Lower Number, mmHg)</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="e.g. 80"
                  value={diastolicBp}
                  onChange={(e) => setDiastolicBp(e.target.value)}
                  required
                />
                <small className="text-muted" style={{ fontSize: '0.75rem' }}>Normal: 60–79 mmHg | Low: &lt; 60 | High: &ge; 80</small>
              </div>
              <div className="col-md-6 d-flex align-items-center">
                <div className="p-3 rounded bg-light border w-100 small text-muted">
                  <strong>AHA Standards:</strong> Low: &lt;60 mmHg | Normal: 60–79 mmHg | Elevated / Stage 1: 80–89 mmHg | Stage 2 High: &ge;90 mmHg
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Health Risk Screening Questions */}
          <div className="card pharmago-card p-4 shadow-sm">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="p-2 bg-success-subtle text-success rounded-circle"><i className="bi bi-question-circle-fill fs-5"></i></span>
              <h5 className="fw-bold mb-0">3. Health Risk Screening Questionnaire</h5>
            </div>
            <p className="text-muted small mb-4">
              Please answer the following clinical lifestyle and cardiovascular risk questions to complete your assessment.
            </p>

            <div className="d-flex flex-column gap-4">
              {questions.map((q, idx) => (
                <div key={q.id} className="p-3 rounded bg-light border">
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <span className="badge bg-secondary-subtle text-dark border">{q.category}</span>
                    <strong className="text-dark small">Question {idx + 1}: {q.question_text}</strong>
                  </div>

                  <div className="row g-2 mt-1">
                    {q.options && q.options.map((opt, oIdx) => {
                      const isSelected = answers[q.id]?.text === opt.text;
                      return (
                        <div key={oIdx} className="col-md-6">
                          <div
                            onClick={() => handleOptionSelect(q.id, opt, q.question_text)}
                            className={`p-2 rounded border small cursor-pointer d-flex align-items-center gap-2 ${
                              isSelected ? 'bg-primary text-white border-primary fw-semibold' : 'bg-white text-secondary'
                            }`}
                            style={{ cursor: 'pointer', transition: 'all 0.15s ease' }}
                          >
                            <i className={`bi ${isSelected ? 'bi-record-circle-fill' : 'bi-circle'}`}></i>
                            <span>{opt.text}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="text-end mt-4 pt-3 border-top">
              <button
                type="submit"
                className="btn btn-pharmago btn-lg px-5 rounded-pill fw-bold"
                disabled={submitting}
              >
                {submitting ? 'Evaluating...' : 'Complete & Save Health Screening'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Abnormal Blood Pressure AI Notification Banner */}
      {bpAlert && (
        <div className="alert alert-danger border-start border-5 border-danger shadow-sm d-flex align-items-start gap-3" role="alert">
          <i className="bi bi-bell-fill fs-3 text-danger"></i>
          <div>
            <h6 className="fw-bold mb-1">{bpAlert.title}</h6>
            <p className="mb-1 small">{bpAlert.notification_message}</p>
            <small className="text-muted">The PharmaGo AI Assistant chat has opened automatically to guide you.</small>
          </div>
        </div>
      )}

      {/* Results Summary Modal / Card */}
      {results && (
        <div className="card pharmago-card p-4 p-md-5 border-start border-5 border-success shadow">
          <div className="d-flex justify-content-between align-items-start mb-4 pb-2 border-bottom">
            <div>
              <span className="badge bg-success text-white px-3 py-1 rounded-pill fw-semibold mb-2">Assessment Results</span>
              <h3 className="fw-bold mb-1">Your Health Summary</h3>
              <p className="text-muted small mb-0">Saved to your health profile for date: {results.date}.</p>
            </div>
            <div className="text-end">
              <span className="badge bg-primary px-3 py-2 fs-6">
                Score: {results.risk_score} Pts
              </span>
            </div>
          </div>

          <div className="row g-4 mb-4 text-center">
            <div className="col-md-4 col-12">
              <div className="p-3 rounded-3 bg-light border">
                <small className="text-muted d-block">BMI Status</small>
                <strong className="fs-4 text-primary">{results.bmi_score}</strong>
                <div className="small fw-semibold mt-1">{results.bmi_category}</div>
              </div>
            </div>

            <div className="col-md-4 col-12">
              <div className="p-3 rounded-3 bg-light border">
                <small className="text-muted d-block">Diastolic Blood Pressure</small>
                <strong className="fs-4 text-dark">{results.diastolic_bp} mmHg</strong>
              </div>
            </div>

            <div className="col-md-4 col-12">
              <div className="p-3 rounded-3 bg-light border">
                <small className="text-muted d-block">Risk Score</small>
                <strong className="fs-4 text-dark">{results.risk_score} Pts</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckYourHealth;
