import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/dashboard-stats');
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching admin stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="card pharmago-card p-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-2 text-muted small">Loading clinical & pharmacy metrics...</p>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const lowStock = data?.low_stock_items || [];
  const expiring = data?.expiring_items || [];
  const recentOrders = data?.recent_orders || [];
  const statusDist = data?.status_distribution || [];

  return (
    <div className="d-flex flex-column gap-4">
      {/* Top Banner */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <span className="badge bg-white text-dark px-3 py-1 rounded-pill fw-bold mb-2">Pharmacy Operations</span>
            <h3 className="fw-bold mb-1">Pharmacist & Admin Dashboard</h3>
            <p className="text-white-50 mb-0 small">
              Live overview of dispensing workflows, inventory threshold alerts, prescription queues, and financial reports.
            </p>
          </div>
          <div className="d-flex gap-2">
            <Link to="/admin/prescriptions" className="btn btn-warning rounded-pill px-3 fw-bold text-dark btn-sm">
              <i className="bi bi-file-earmark-medical me-1"></i> Review Prescriptions ({kpis.pending_prescriptions || 0})
            </Link>
            <Link to="/admin/products" className="btn btn-light rounded-pill px-3 fw-bold text-dark btn-sm">
              <i className="bi bi-plus-circle me-1 text-primary"></i> Add Medicine
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="row g-3">
        <div className="col-xl-3 col-md-6">
          <div className="card pharmago-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted small fw-semibold">Total Revenue</span>
              <span className="p-2 bg-success-subtle text-success rounded-circle"><i className="bi bi-currency-dollar"></i></span>
            </div>
            <h3 className="fw-bold mb-0 text-success">${Number(kpis.total_revenue || 0).toFixed(2)}</h3>
            <small className="text-muted">{kpis.total_orders || 0} Total Orders Placed</small>
          </div>
        </div>

        <div className="col-xl-3 col-md-6">
          <div className="card pharmago-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted small fw-semibold">Pending Prescriptions</span>
              <span className="p-2 bg-danger-subtle text-danger rounded-circle"><i className="bi bi-file-earmark-medical"></i></span>
            </div>
            <h3 className="fw-bold mb-0 text-danger">{kpis.pending_prescriptions || 0}</h3>
            <small className="text-muted">Awaiting Pharmacist Verification</small>
          </div>
        </div>

        <div className="col-xl-3 col-md-6">
          <div className="card pharmago-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted small fw-semibold">Low Stock Warnings</span>
              <span className="p-2 bg-warning-subtle text-warning rounded-circle"><i className="bi bi-exclamation-triangle"></i></span>
            </div>
            <h3 className="fw-bold mb-0 text-warning">{kpis.low_stock_count || 0}</h3>
            <small className="text-muted">Items Below Safety Threshold</small>
          </div>
        </div>

        <div className="col-xl-3 col-md-6">
          <div className="card pharmago-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted small fw-semibold">Open Consultations</span>
              <span className="p-2 bg-info-subtle text-info rounded-circle"><i className="bi bi-chat-dots"></i></span>
            </div>
            <h3 className="fw-bold mb-0 text-info">{kpis.open_consultations || 0}</h3>
            <small className="text-muted">Inquiries from Customers</small>
          </div>
        </div>
      </div>

      {/* Row 2: Critical Alerts: Low Stock & Expiring Medications */}
      <div className="row g-4">
        {/* Low Stock Alerts */}
        <div className="col-lg-6">
          <div className="card pharmago-card p-4 h-100 shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
                <i className="bi bi-exclamation-circle-fill text-warning"></i>
                Low Stock Inventory Alerts
              </h5>
              <Link to="/admin/inventory?filter=low_stock" className="small text-primary fw-semibold text-decoration-none">
                Manage Stock <i className="bi bi-chevron-right"></i>
              </Link>
            </div>

            {lowStock.length === 0 ? (
              <p className="text-muted small mb-0">All product inventories are above minimum safety thresholds.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th>Product</th>
                      <th>Branch</th>
                      <th>Current Qty</th>
                      <th>Min Alert</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStock.map((item) => (
                      <tr key={item.id}>
                        <td className="fw-bold text-dark">{item.product_name}</td>
                        <td className="text-muted">{item.branch_name}</td>
                        <td>
                          <span className="badge bg-danger">{item.stock_quantity} left</span>
                        </td>
                        <td className="text-muted">{item.min_alert_quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Expiring Soon (< 90 Days) */}
        <div className="col-lg-6">
          <div className="card pharmago-card p-4 h-100 shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0 text-dark d-flex align-items-center gap-2">
                <i className="bi bi-hourglass-split text-danger"></i>
                Expiry Risk Forecast (&lt; 90 Days)
              </h5>
              <Link to="/admin/inventory?filter=expiring" className="small text-primary fw-semibold text-decoration-none">
                View All Expiries <i className="bi bi-chevron-right"></i>
              </Link>
            </div>

            {expiring.length === 0 ? (
              <p className="text-muted small mb-0">No medication batches expiring within the next 90 days.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th>Medication</th>
                      <th>Batch #</th>
                      <th>Expiry Date</th>
                      <th>Days Left</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expiring.map((item) => (
                      <tr key={item.id}>
                        <td className="fw-bold text-dark">{item.product_name}</td>
                        <td className="text-muted">{item.batch_number}</td>
                        <td className="text-danger fw-semibold">{item.expiry_date}</td>
                        <td>
                          <span className={`badge ${item.days_to_expiry < 0 ? 'bg-danger' : 'bg-warning text-dark'}`}>
                            {item.days_to_expiry < 0 ? 'Expired' : `${item.days_to_expiry} days`}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Recent Orders & Status Distribution */}
      <div className="row g-4">
        {/* Recent Orders */}
        <div className="col-lg-8">
          <div className="card pharmago-card p-4 shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Recent Dispensing Orders</h5>
              <Link to="/admin/orders" className="small text-primary fw-semibold text-decoration-none">
                All Orders <i className="bi bi-chevron-right"></i>
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <p className="text-muted small mb-0">No recent orders found.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Payment</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="fw-bold text-dark">{o.order_number}</td>
                        <td>
                          <span className="fw-semibold">{o.customer_name}</span>
                          <small className="d-block text-muted">{o.customer_email}</small>
                        </td>
                        <td className="fw-bold text-success">${o.net_amount}</td>
                        <td>
                          <span className={`badge ${o.payment_status === 'paid' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-dark'}`}>
                            {o.payment_method}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${
                            o.order_status === 'Delivered' ? 'bg-success' :
                            o.order_status === 'Cancelled' ? 'bg-danger' :
                            o.order_status === 'Approved' ? 'bg-info' : 'bg-warning text-dark'
                          }`}>
                            {o.order_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Status Distribution */}
        <div className="col-lg-4">
          <div className="card pharmago-card p-4 shadow-sm h-100">
            <h5 className="fw-bold mb-3">Order Status Pipeline</h5>
            <div className="d-flex flex-column gap-3">
              {statusDist.map((item, idx) => (
                <div key={idx} className="p-3 rounded bg-light border d-flex justify-content-between align-items-center">
                  <span className="fw-semibold small">{item.order_status}</span>
                  <span className="badge bg-primary px-3 py-2 rounded-pill fs-6">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
