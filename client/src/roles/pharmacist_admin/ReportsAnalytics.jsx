import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const ReportsAnalytics = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await api.get('/admin/reports');
        if (res.data.success) {
          setReportData(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching reports:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) {
    return (
      <div className="card pharmago-card p-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-2 text-muted small">Compiling pharmacy analytics & reports...</p>
      </div>
    );
  }

  const categorySales = reportData?.sales_by_category || [];
  const topProducts = reportData?.top_products || [];
  const expiryForecast = reportData?.expiry_forecast || {};
  const onlinePerf = reportData?.online_performance || {};
  const paymentRevenue = reportData?.monthly_revenue || [];

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <h3 className="fw-bold mb-1">Reports & Analytics</h3>
        <p className="text-white-50 mb-0 small">
          Data-driven clinical and sales performance, stock turnover rates, and pharmaceutical expiry risk forecasting.
        </p>
      </div>

      {/* Row 1: Expiry Risk Forecast Summary */}
      <div className="card pharmago-card p-4 shadow-sm">
        <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
          <i className="bi bi-shield-exclamation text-danger"></i>
          Pharmaceutical Expiry Risk Breakdown
        </h5>
        <div className="row g-3 text-center">
          <div className="col-md-2 col-4">
            <div className="p-3 rounded bg-danger text-white">
              <h4 className="fw-bold mb-0">{expiryForecast.expired || 0}</h4>
              <small>Already Expired</small>
            </div>
          </div>
          <div className="col-md-2 col-4">
            <div className="p-3 rounded bg-warning text-dark">
              <h4 className="fw-bold mb-0">{expiryForecast.expiring_30_days || 0}</h4>
              <small>&le; 30 Days Left</small>
            </div>
          </div>
          <div className="col-md-2 col-4">
            <div className="p-3 rounded bg-warning-subtle text-dark border">
              <h4 className="fw-bold mb-0">{expiryForecast.expiring_60_days || 0}</h4>
              <small>31 - 60 Days</small>
            </div>
          </div>
          <div className="col-md-3 col-6">
            <div className="p-3 rounded bg-light border">
              <h4 className="fw-bold mb-0">{expiryForecast.expiring_90_days || 0}</h4>
              <small className="text-muted">61 - 90 Days</small>
            </div>
          </div>
          <div className="col-md-3 col-6">
            <div className="p-3 rounded bg-success-subtle text-success border">
              <h4 className="fw-bold mb-0">{expiryForecast.safe_stock || 0}</h4>
              <small className="text-success">&gt; 90 Days (Safe)</small>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Top Selling Medicines & Sales by Category */}
      <div className="row g-4">
        {/* Top Selling Medicines */}
        <div className="col-lg-7">
          <div className="card pharmago-card p-4 h-100 shadow-sm">
            <h5 className="fw-bold mb-3">Top Selling Medications</h5>
            {topProducts.length === 0 ? (
              <p className="text-muted small">No completed sales recorded yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 small">
                  <thead className="table-light">
                    <tr>
                      <th>Medication</th>
                      <th>Brand</th>
                      <th>Units Sold</th>
                      <th>Gross Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.map((p) => (
                      <tr key={p.id}>
                        <td className="fw-bold text-dark">{p.name}</td>
                        <td className="text-muted">{p.brand} ({p.dosage_form})</td>
                        <td><span className="badge bg-primary-subtle text-primary">{p.total_quantity_sold} units</span></td>
                        <td className="fw-bold text-success">${Number(p.total_sales || 0).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Sales by Category */}
        <div className="col-lg-5">
          <div className="card pharmago-card p-4 h-100 shadow-sm">
            <h5 className="fw-bold mb-3">Revenue by Category</h5>
            {categorySales.length === 0 ? (
              <p className="text-muted small">No category sales recorded yet.</p>
            ) : (
              <div className="d-flex flex-column gap-3">
                {categorySales.map((c, idx) => (
                  <div key={idx} className="p-3 rounded bg-light border d-flex justify-content-between align-items-center">
                    <div>
                      <strong className="text-dark d-block">{c.category_name}</strong>
                      <small className="text-muted">{c.units_sold} units dispensed</small>
                    </div>
                    <span className="fs-6 fw-bold text-success">${Number(c.total_revenue).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Online Performance & Revenue by Payment Method */}
      <div className="row g-4">
        {/* Online Dispensing Performance */}
        <div className="col-lg-7">
          <div className="card pharmago-card p-4 h-100 shadow-sm">
            <h5 className="fw-bold mb-3">Online Dispensing Performance</h5>
            <div className="row g-3 text-center">
              <div className="col-sm-6">
                <div className="p-3 bg-light rounded border">
                  <small className="text-muted d-block">Total Orders Dispatched</small>
                  <h4 className="fw-bold text-dark mb-0">{onlinePerf.total_orders || 0}</h4>
                </div>
              </div>
              <div className="col-sm-6">
                <div className="p-3 bg-light rounded border">
                  <small className="text-muted d-block">Total Revenue</small>
                  <h4 className="fw-bold text-success mb-0">${Number(onlinePerf.total_revenue || 0).toFixed(2)}</h4>
                </div>
              </div>
              <div className="col-sm-6">
                <div className="p-3 bg-light rounded border">
                  <small className="text-muted d-block">Central Inventory Stock</small>
                  <h4 className="fw-bold text-primary mb-0">{onlinePerf.total_inventory_units || 0} units</h4>
                </div>
              </div>
              <div className="col-sm-6">
                <div className="p-3 bg-light rounded border">
                  <small className="text-muted d-block">Registered Patients</small>
                  <h4 className="fw-bold text-info mb-0">{onlinePerf.total_patients || 0}</h4>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Revenue by Payment Method */}
        <div className="col-lg-5">
          <div className="card pharmago-card p-4 h-100 shadow-sm">
            <h5 className="fw-bold mb-3">Revenue by Payment Method</h5>
            {paymentRevenue.length === 0 ? (
              <p className="text-muted small">No payment data recorded yet.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {paymentRevenue.map((m, idx) => (
                  <div key={idx} className="p-3 rounded bg-light border d-flex justify-content-between align-items-center">
                    <div>
                      <strong className="text-dark">{m.payment_method}</strong>
                      <small className="text-muted d-block">{m.total_orders} orders</small>
                    </div>
                    <span className="fw-bold text-success fs-6">${Number(m.revenue).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsAnalytics;
