import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Selected order details modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [updateStatus, setUpdateStatus] = useState('');
  const [updatePayment, setUpdatePayment] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      if (searchTerm) params.append('search', searchTerm);

      const res = await api.get(`/admin/orders?${params.toString()}`);
      if (res.data.success) {
        setOrders(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching admin orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchOrders();
  };

  const openOrderModal = async (id) => {
    setDetailLoading(true);
    try {
      const res = await api.get(`/admin/orders/${id}`);
      if (res.data.success) {
        const o = res.data.data;
        setSelectedOrder(o);
        setUpdateStatus(o.order_status);
        setUpdatePayment(o.payment_status);
        setOrderNotes(o.order_notes || '');
      }
    } catch (err) {
      alert('Failed to load order details.');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleQuickStatusChange = async (orderId, newStatus) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, {
        order_status: newStatus
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, order_status: newStatus } : o))
      );
    } catch (err) {
      alert('Failed to update order status.');
    }
  };

  const handleStatusSave = async () => {
    if (!selectedOrder) return;
    setSaving(true);
    try {
      await api.put(`/admin/orders/${selectedOrder.id}/status`, {
        order_status: updateStatus,
        payment_status: updatePayment,
        order_notes: orderNotes
      });
      setSelectedOrder(null);
      fetchOrders();
    } catch (err) {
      alert('Failed to update order status.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <h3 className="fw-bold mb-1">Order Management</h3>
        <p className="text-white-50 mb-0 small">
          Review patient orders, verify clinical statuses, update tracking pipelines, and supervise payments.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="card pharmago-card p-3 shadow-sm">
        <form onSubmit={handleSearch} className="row g-3 align-items-center">
          <div className="col-md-5">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0"><i className="bi bi-search text-muted"></i></span>
              <input
                type="text"
                className="form-control border-start-0 ps-0"
                placeholder="Search by order #, customer name, email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="col-md-5">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Order Statuses</option>
              <option value="Pending">Pending (Requires Pharmacist Review)</option>
              <option value="Processing">Processing</option>
              <option value="Approved">Approved</option>
              <option value="Shipped">Shipped / Out for Delivery</option>
              <option value="Delivered">Delivered</option>
              <option value="Not Delivered">Not Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="col-md-2">
            <button type="submit" className="btn btn-pharmago w-100 rounded-pill">
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Orders Table */}
      <div className="card pharmago-card p-4 shadow-sm">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-cart-x fs-1 d-block mb-2"></i>
            <h6>No Orders Found Matching Criteria</h6>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Net Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="fw-bold text-dark">{o.order_number || `#ORD-${o.id}`}</td>
                    <td>
                      <strong className="d-block text-dark">{o.customer_name}</strong>
                      <small className="text-muted">{o.customer_phone} • {o.customer_email}</small>
                    </td>
                    <td>{o.item_count} items</td>
                    <td className="fw-bold text-success">${Number(o.net_amount).toFixed(2)}</td>
                    <td>
                      <span className={`badge ${o.payment_status === 'paid' ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-dark'}`}>
                        {o.payment_status}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <span className={`badge ${
                          o.order_status === 'Delivered' ? 'bg-success' :
                          o.order_status === 'Not Delivered' ? 'bg-secondary' :
                          o.order_status === 'Cancelled' ? 'bg-danger' :
                          o.order_status === 'Approved' ? 'bg-info' : 'bg-warning text-dark'
                        }`}>
                          {o.order_status}
                        </span>
                        <select
                          aria-label={`Change status for order ${o.id}`}
                          className="form-select form-select-sm"
                          style={{ width: '140px' }}
                          value={o.order_status}
                          onChange={(e) => handleQuickStatusChange(o.id, e.target.value)}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Approved">Approved</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Not Delivered">Not Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </td>
                    <td>
                      <button
                        onClick={() => openOrderModal(o.id)}
                        className="btn btn-sm btn-outline-primary rounded-pill px-3"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Inspection Modal */}
      {selectedOrder && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom py-3">
                <h5 className="modal-title fw-bold">Manage Order: {selectedOrder.order_number || `#ORD-${selectedOrder.id}`}</h5>
                <button type="button" className="btn-close" onClick={() => setSelectedOrder(null)}></button>
              </div>

              <div className="modal-body p-4 d-flex flex-column gap-3">
                <div className="row g-3 p-3 rounded bg-light border small">
                  <div className="col-sm-6">
                    <span className="text-muted d-block">Customer:</span>
                    <strong>{selectedOrder.customer_name}</strong>
                    <div className="text-muted">{selectedOrder.customer_email} • {selectedOrder.customer_phone}</div>
                  </div>
                  <div className="col-sm-6">
                    <span className="text-muted d-block">Shipping Address:</span>
                    <span>{selectedOrder.shipping_address}</span>
                  </div>
                </div>

                {/* Items */}
                <h6 className="fw-bold mb-1">Medications Dispensed:</h6>
                <div className="table-responsive">
                  <table className="table table-bordered table-sm align-middle small mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Medication</th>
                        <th>Brand / Barcode</th>
                        <th>Frequency</th>
                        <th>Qty</th>
                        <th>Unit Price</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items && selectedOrder.items.map((i) => (
                        <tr key={i.id}>
                          <td>
                            <strong>{i.product_name}</strong>
                            {i.prescription_required ? <span className="badge badge-rx ms-1">Rx</span> : null}
                          </td>
                          <td>{i.brand || i.bar_code_serial || 'Standard'}</td>
                          <td>{i.frequency || 'N/A'}</td>
                          <td>{i.quantity}</td>
                          <td>${Number(i.unit_price).toFixed(2)}</td>
                          <td className="fw-bold">${(Number(i.quantity) * Number(i.unit_price)).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Attached Prescription Preview */}
                {selectedOrder.prescription && (
                  <div className="p-3 rounded bg-warning-subtle border border-warning-subtle small">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <strong className="text-danger"><i className="bi bi-file-earmark-medical me-1"></i>Doctor Prescription Attached:</strong>
                      <span className="badge bg-secondary">{selectedOrder.prescription.status}</span>
                    </div>
                    <div>Doctor: {selectedOrder.prescription.doctor_name || 'Unspecified'}</div>
                    <div className="mt-2">
                      <a href={selectedOrder.prescription.file_url} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-danger">
                        <i className="bi bi-box-arrow-up-right me-1"></i> Open Prescription File
                      </a>
                    </div>
                  </div>
                )}

                {/* Status Update Controls */}
                <div className="row g-3 pt-2 border-top">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Order Fulfillment Status *</label>
                    <select
                      className="form-select form-select-sm"
                      value={updateStatus}
                      onChange={(e) => setUpdateStatus(e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Approved">Approved (Prescription Verified)</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Not Delivered">Not Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Payment Status *</label>
                    <select
                      className="form-select form-select-sm"
                      value={updatePayment}
                      onChange={(e) => setUpdatePayment(e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed / Refunded</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Internal Pharmacist Notes</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="e.g. Checked with doctor Dr. Smith; dosage approved."
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer border-top py-2">
                <button type="button" className="btn btn-sm btn-light" onClick={() => setSelectedOrder(null)}>
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-pharmago px-4 rounded-pill"
                  onClick={handleStatusSave}
                  disabled={saving}
                >
                  {saving ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManagement;
