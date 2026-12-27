import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const CustomerManagement = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Selected customer details modal
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/customers?search=${encodeURIComponent(searchTerm)}`);
      if (res.data.success) {
        setCustomers(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCustomers();
  };

  const openCustomerModal = async (id) => {
    setModalLoading(true);
    try {
      const res = await api.get(`/admin/customers/${id}`);
      if (res.data.success) {
        setSelectedCustomer(res.data.data);
      }
    } catch (err) {
      alert('Failed to load customer profile details.');
    } finally {
      setModalLoading(false);
    }
  };

  const toggleCustomerActive = async (id, currentStatus) => {
    try {
      await api.put(`/admin/customers/${id}/status`, { is_active: !currentStatus });
      fetchCustomers();
      if (selectedCustomer && selectedCustomer.customer.id === id) {
        setSelectedCustomer(prev => ({
          ...prev,
          customer: { ...prev.customer, is_active: !currentStatus ? 1 : 0 }
        }));
      }
    } catch (err) {
      alert('Failed to update customer status.');
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <h3 className="fw-bold mb-1">Customer & Patient Management</h3>
        <p className="text-white-50 mb-0 small">
          Supervise registered patients, view clinical medication histories, allergies, and account statuses.
        </p>
      </div>

      {/* Search Bar */}
      <div className="card pharmago-card p-3 shadow-sm">
        <form onSubmit={handleSearch} className="row g-2 align-items-center">
          <div className="col-md-10">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0"><i className="bi bi-search text-muted"></i></span>
              <input
                type="text"
                className="form-control border-start-0 ps-0"
                placeholder="Search customers by name, email, or telephone number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-2">
            <button type="submit" className="btn btn-pharmago w-100 rounded-pill">
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Customers Table */}
      <div className="card pharmago-card p-4 shadow-sm">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        ) : customers.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-person-x fs-1 d-block mb-2"></i>
            <h6>No Customers Registered Matching Search</h6>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Patient Name</th>
                  <th>Contact Info</th>
                  <th>Blood Group</th>
                  <th>Orders Placed</th>
                  <th>Total Spent</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div className="p-2 bg-light rounded-circle text-primary">
                          <i className="bi bi-person-fill"></i>
                        </div>
                        <div>
                          <strong className="text-dark d-block">{c.full_name}</strong>
                          <small className="text-muted">{c.gender ? `${c.gender} • ` : ''}Patient #{c.id}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="text-dark fw-semibold">{c.email}</div>
                      <small className="text-muted">{c.phone || 'No phone recorded'}</small>
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border">
                        {c.blood_group || 'N/A'}
                      </span>
                    </td>
                    <td>{c.order_count} orders</td>
                    <td className="fw-bold text-success">${Number(c.total_spent || 0).toFixed(2)}</td>
                    <td>
                      <span className={`badge ${c.is_active ? 'bg-success-subtle text-success' : 'bg-danger'}`}>
                        {c.is_active ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <button
                          onClick={() => openCustomerModal(c.id)}
                          className="btn btn-sm btn-outline-primary rounded-pill px-3"
                        >
                          Profile & History
                        </button>
                        <button
                          onClick={() => toggleCustomerActive(c.id, c.is_active)}
                          className={`btn btn-sm rounded-pill px-2 ${c.is_active ? 'btn-outline-danger' : 'btn-outline-success'}`}
                          title={c.is_active ? 'Suspend Account' : 'Activate Account'}
                        >
                          <i className={`bi ${c.is_active ? 'bi-lock' : 'bi-unlock'}`}></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Complete Profile Modal */}
      {selectedCustomer && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom py-3">
                <h5 className="modal-title fw-bold">Patient Health Record: {selectedCustomer.customer.full_name}</h5>
                <button type="button" className="btn-close" onClick={() => setSelectedCustomer(null)}></button>
              </div>

              <div className="modal-body p-4 d-flex flex-column gap-4">
                {/* Clinical Overview Card */}
                <div className="p-3 rounded-3 bg-light border small">
                  <h6 className="fw-bold text-primary mb-2"><i className="bi bi-heart-pulse-fill me-1"></i>Patient Health Profile:</h6>
                  <div className="row g-2">
                    <div className="col-sm-3">
                      <strong>Blood Group:</strong>
                      <div className="text-dark fw-semibold">{selectedCustomer.customer.blood_group || 'N/A'}</div>
                    </div>
                    <div className="col-sm-3">
                      <strong>Gender:</strong>
                      <div className="text-dark">{selectedCustomer.customer.gender || 'N/A'}</div>
                    </div>
                    <div className="col-sm-3">
                      <strong>Date of Birth:</strong>
                      <div className="text-dark">{selectedCustomer.customer.date_of_birth ? new Date(selectedCustomer.customer.date_of_birth).toLocaleDateString() : 'N/A'}</div>
                    </div>
                    <div className="col-sm-3">
                      <strong>Health Notes:</strong>
                      <div className="text-secondary">{selectedCustomer.customer.notes || 'None noted.'}</div>
                    </div>
                  </div>
                </div>

                {/* Patient Orders History */}
                <div>
                  <h6 className="fw-bold mb-2">Order History ({selectedCustomer.orders.length}):</h6>
                  {selectedCustomer.orders.length === 0 ? (
                    <small className="text-muted">No orders placed by this patient.</small>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-bordered table-sm align-middle small mb-0">
                        <thead className="table-light">
                          <tr>
                            <th>Order #</th>
                            <th>Date</th>
                            <th>Total</th>
                            <th>Payment</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedCustomer.orders.map((o) => (
                            <tr key={o.id}>
                              <td className="fw-bold">{o.order_number || `#ORD-${o.id}`}</td>
                              <td>{o.created_at ? new Date(o.created_at).toLocaleDateString() : `#${o.id}`}</td>
                              <td className="text-success fw-bold">${Number(o.net_amount).toFixed(2)}</td>
                              <td>{o.payment_status}</td>
                              <td><span className="badge bg-secondary">{o.order_status}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Health Assessment Records */}
                <div>
                  <h6 className="fw-bold mb-2">Health Assessments Completed ({selectedCustomer.assessments.length}):</h6>
                  {selectedCustomer.assessments.length === 0 ? (
                    <small className="text-muted">No health questionnaires completed.</small>
                  ) : (
                    <div className="d-flex flex-column gap-2">
                      {selectedCustomer.assessments.map((a) => {
                        const aDate = a.date ? new Date(a.date).toLocaleDateString() : (a.created_at ? new Date(a.created_at).toLocaleDateString() : `#Assessment ${a.id}`);
                        const calcBmi = a.bmi_score || (a.height_cm && a.weight_kg ? (a.weight_kg / Math.pow(a.height_cm / 100, 2)).toFixed(1) : null);
                        return (
                          <div key={a.id} className="p-2 rounded bg-light border small d-flex justify-content-between align-items-center">
                            <div>
                              <strong>{aDate}</strong>
                              {calcBmi && ` — BMI: ${calcBmi}`}
                              {a.diastolic_bp && ` • Diastolic BP: ${a.diastolic_bp} mmHg`}
                            </div>
                            <span className="badge bg-primary">Score: {a.risk_score} Pts</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-footer border-top py-2">
                <button type="button" className="btn btn-sm btn-secondary rounded-pill px-4" onClick={() => setSelectedCustomer(null)}>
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

export default CustomerManagement;
