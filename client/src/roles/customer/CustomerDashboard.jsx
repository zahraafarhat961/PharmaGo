import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/customer/dashboard-summary');
        if (res.data.success) {
          setSummary(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="card pharmago-card p-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-2 text-muted small">Loading your dashboard...</p>
      </div>
    );
  }

  const stats = summary?.stats || {};
  const recentOrders = summary?.recent_orders || [];
  const activeRefills = summary?.active_refills || [];
  const latestAssessment = summary?.latest_assessment;
  const consultations = summary?.recent_consultations || [];

  return (
    <div className="d-flex flex-column gap-4">
      {/* Welcome Banner */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span className="badge bg-white text-dark px-3 py-1 rounded-pill fw-semibold mb-2">Patient Dashboard</span>
            <h3 className="fw-bold mb-1">Hello, {user?.full_name}!</h3>
            <p className="text-white-50 mb-0 small">
              Here is an overview of your active medication therapy, health screening records, and refill schedules.
            </p>
          </div>
          <div className="d-flex gap-2">
            <Link to="/products" className="btn btn-light rounded-pill px-3 fw-bold text-dark btn-sm">
              <i className="bi bi-capsule me-1 text-primary"></i> Order Medicine
            </Link>
            <Link to="/customer/health-check" className="btn btn-warning rounded-pill px-3 fw-bold text-dark btn-sm">
              <i className="bi bi-heart-pulse-fill me-1 text-danger"></i> Check Health
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="row g-3">
        <div className="col-md-3 col-6">
          <div className="card pharmago-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Active Orders</span>
              <span className="p-2 bg-primary-subtle text-primary rounded-circle"><i className="bi bi-box-seam"></i></span>
            </div>
            <h3 className="fw-bold mb-0">{stats.active_orders || 0}</h3>
            <small className="text-muted">{stats.total_orders || 0} Total Orders</small>
          </div>
        </div>

        <div className="col-md-3 col-6">
          <div className="card pharmago-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Refill Reminders</span>
              <span className="p-2 bg-warning-subtle text-warning rounded-circle"><i className="bi bi-alarm"></i></span>
            </div>
            <h3 className="fw-bold mb-0">{stats.active_refills || 0}</h3>
            <small className="text-muted">Active Schedules</small>
          </div>
        </div>

        <div className="col-md-3 col-6">
          <div className="card pharmago-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Consultations</span>
              <span className="p-2 bg-info-subtle text-info rounded-circle"><i className="bi bi-chat-dots"></i></span>
            </div>
            <h3 className="fw-bold mb-0">{stats.consultations_count || 0}</h3>
            <small className="text-muted">Pharmacist Inquiries</small>
          </div>
        </div>

        <div className="col-md-3 col-6">
          <div className="card pharmago-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="text-muted small fw-semibold">Health Score</span>
              <span className="p-2 bg-success-subtle text-success rounded-circle"><i className="bi bi-heart-pulse"></i></span>
            </div>
            <h3 className="fw-bold mb-0 text-success">
              {latestAssessment ? `${latestAssessment.risk_score} Pts` : 'Not Screened'}
            </h3>
            <small className="text-muted">
              {latestAssessment ? `Screened: ${latestAssessment.date ? new Date(latestAssessment.date).toLocaleDateString() : 'Recent'}` : 'Take free assessment'}
            </small>
          </div>
        </div>
      </div>

      {/* Main Sections: Recent Orders & Active Refills */}
      <div className="row g-4">
        {/* Recent Orders */}
        <div className="col-lg-7">
          <div className="card pharmago-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Recent Orders</h5>
              <Link to="/customer/orders" className="small text-primary fw-semibold text-decoration-none">
                View All Orders <i className="bi bi-chevron-right"></i>
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="p-4 text-center text-muted">
                <i className="bi bi-bag-x fs-2 d-block mb-2"></i>
                <p className="small mb-2">You haven't placed any medication orders yet.</p>
                <Link to="/products" className="btn btn-sm btn-pharmago rounded-pill">
                  Start Browsing Medicines
                </Link>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small">
                    <tr>
                      <th>Order #</th>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody className="small">
                    {recentOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="fw-semibold">{o.order_number || `#ORD-${o.id}`}</td>
                        <td className="text-muted">{o.created_at ? new Date(o.created_at).toLocaleDateString() : `#${o.id}`}</td>
                        <td className="fw-bold text-dark">${o.net_amount}</td>
                        <td>
                          <span className={`badge ${
                            o.order_status === 'Delivered' ? 'bg-success' :
                            o.order_status === 'Cancelled' ? 'bg-danger' :
                            o.order_status === 'Approved' ? 'bg-info' : 'bg-warning text-dark'
                          }`}>
                            {o.order_status}
                          </span>
                        </td>
                        <td>
                          <Link to={`/customer/orders`} className="btn btn-sm btn-light border py-0 px-2">
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Active Refill Reminders */}
        <div className="col-lg-5">
          <div className="card pharmago-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Refill Reminders</h5>
              <Link to="/customer/refills" className="small text-primary fw-semibold text-decoration-none">
                Manage <i className="bi bi-chevron-right"></i>
              </Link>
            </div>

            {activeRefills.length === 0 ? (
              <div className="p-4 text-center text-muted">
                <i className="bi bi-alarm fs-2 d-block mb-2"></i>
                <p className="small mb-2">No active refill schedules setup.</p>
                <Link to="/customer/refills" className="btn btn-sm btn-outline-primary rounded-pill">
                  Add Reminder
                </Link>
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {activeRefills.map((refill) => (
                  <div key={refill.id} className="p-3 rounded bg-light border d-flex justify-content-between align-items-center">
                    <div>
                      <h6 className="fw-bold mb-0 text-dark small">{refill.medication_name}</h6>
                      <small className="text-muted d-block">{refill.dosage} • {refill.frequency}</small>
                      <small className="text-primary fw-semibold">Next Refill: {refill.next_refill_date}</small>
                    </div>
                    <span className="badge bg-success-subtle text-success border">Active</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Latest Health Assessment & Clinical Recommendations */}
      {latestAssessment && (
        <div className="card pharmago-card p-4">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
              <span className="badge bg-primary-subtle text-primary border mb-1">Health Hub Record</span>
              <h5 className="fw-bold mb-0">Your Latest Health Assessment Summary</h5>
              <small className="text-muted">{latestAssessment.created_at ? `Completed on ${new Date(latestAssessment.created_at).toLocaleDateString()}` : 'Latest Screening'}</small>
            </div>
            <Link to="/customer/health-check" className="btn btn-sm btn-pharmago-outline rounded-pill">
              Retake Assessment
            </Link>
          </div>

          <div className="row g-3 mb-3 text-center">
            <div className="col-sm-3 col-6">
              <div className="p-2 rounded bg-light border">
                <small className="text-muted d-block">BMI Status</small>
                <strong className="fs-5">
                  {latestAssessment.bmi_score || (latestAssessment.height_cm && latestAssessment.weight_kg ? (latestAssessment.weight_kg / Math.pow(latestAssessment.height_cm / 100, 2)).toFixed(1) : 'N/A')}
                </strong>
                {latestAssessment.bmi_category && <span className="d-block small text-muted">({latestAssessment.bmi_category})</span>}
              </div>
            </div>
            <div className="col-sm-3 col-6">
              <div className="p-2 rounded bg-light border">
                <small className="text-muted d-block">Blood Pressure</small>
                <strong className="fs-5">
                  {latestAssessment.systolic_bp && latestAssessment.diastolic_bp
                    ? `${latestAssessment.systolic_bp}/${latestAssessment.diastolic_bp}`
                    : 'N/A'}
                </strong>
                <span className="d-block small text-muted">mmHg</span>
              </div>
            </div>
            <div className="col-sm-3 col-6">
              <div className="p-2 rounded bg-light border">
                <small className="text-muted d-block">Blood Glucose</small>
                <strong className="fs-5">{latestAssessment.blood_glucose_mg_dl || 'N/A'}</strong>
                <span className="d-block small text-muted">mg/dL</span>
              </div>
            </div>
            <div className="col-sm-3 col-6">
              <div className="p-2 rounded bg-light border">
                <small className="text-muted d-block">Risk Profile</small>
                <strong className={`fs-5 ${latestAssessment.risk_level === 'High Risk' ? 'text-danger' : 'text-success'}`}>
                  {latestAssessment.risk_level}
                </strong>
                <span className="d-block small text-muted">Screening</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded bg-light text-secondary small" style={{ whiteSpace: 'pre-line' }}>
            <strong className="text-dark d-block mb-1"><i className="bi bi-lightbulb-fill text-warning me-1"></i>Clinical Recommendations:</strong>
            {latestAssessment.recommendations}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
