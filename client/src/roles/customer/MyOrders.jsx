import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/customer/orders');
        if (res.data.success) {
          setOrders(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const openOrderModal = async (orderId) => {
    setModalLoading(true);
    try {
      const res = await api.get(`/customer/orders/${orderId}`);
      if (res.data.success) {
        setSelectedOrder(res.data.data);
      }
    } catch (err) {
      alert('Failed to load order details.');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <h3 className="fw-bold mb-1">My Orders & Prescriptions</h3>
        <p className="text-white-50 mb-0 small">
          Track fulfillment progress, pharmacist reviews, and delivery stages for all your orders.
        </p>
      </div>

      {loading ? (
        <div className="card pharmago-card p-5 text-center">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2 text-muted small">Loading order history...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="card pharmago-card p-5 text-center shadow-sm">
          <i className="bi bi-box-seam fs-1 text-muted mb-2"></i>
          <h5 className="fw-bold">No Orders Placed Yet</h5>
          <p className="text-muted small mb-3">Browse our verified medicine catalog to place your first delivery order.</p>
          <div>
            <Link to="/products" className="btn btn-pharmago rounded-pill px-4">
              Browse Medicines Catalog
            </Link>
          </div>
        </div>
      ) : (
        <div className="card pharmago-card p-4 shadow-sm">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light small">
                <tr>
                  <th>Order #</th>
                  <th>Placed Date</th>
                  <th>Items</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody className="small">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="fw-bold">{o.order_number || `#ORD-${o.id}`}</td>
                    <td className="text-muted">{o.created_at ? new Date(o.created_at).toLocaleDateString() : `#${o.id}`}</td>
                    <td>{o.total_items} item(s)</td>
                    <td className="fw-bold text-dark">${o.net_amount}</td>
                    <td>
                      <span className={`badge ${
                        o.order_status === 'Delivered' ? 'bg-success' :
                        o.order_status === 'Not Delivered' ? 'bg-secondary' :
                        o.order_status === 'Approved' ? 'bg-info' :
                        o.order_status === 'Cancelled' ? 'bg-danger' : 'bg-warning text-dark'
                      }`}>
                        {o.order_status}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => openOrderModal(o.id)}
                        className="btn btn-sm btn-outline-primary rounded-pill px-3"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom py-3">
                <h5 className="modal-title fw-bold">Order Details: {selectedOrder.order_number || `#ORD-${selectedOrder.id}`}</h5>
                <button type="button" className="btn-close" onClick={() => setSelectedOrder(null)}></button>
              </div>

              <div className="modal-body p-4">
                <div className="row g-3 mb-4 small">
                  <div className="col-sm-4">
                    <span className="text-muted d-block">Order Status:</span>
                    <span className={`badge fs-6 mt-1 ${
                      selectedOrder.order_status === 'Delivered' ? 'bg-success' :
                      selectedOrder.order_status === 'Not Delivered' ? 'bg-secondary' :
                      selectedOrder.order_status === 'Approved' ? 'bg-info' :
                      selectedOrder.order_status === 'Cancelled' ? 'bg-danger' : 'bg-warning text-dark'
                    }`}>{selectedOrder.order_status}</span>
                  </div>
                  <div className="col-sm-4">
                    <span className="text-muted d-block">Payment Status:</span>
                    <strong className="text-dark">{selectedOrder.payment_status}</strong>
                  </div>
                  <div className="col-sm-4">
                    <span className="text-muted d-block">Delivery Address:</span>
                    <span>{selectedOrder.shipping_address} (Phone: {selectedOrder.contact_phone})</span>
                  </div>
                </div>

                {/* Items List */}
                <h6 className="fw-bold mb-2">Medications Ordered:</h6>
                <div className="table-responsive mb-4">
                  <table className="table table-bordered table-sm align-middle small mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Product</th>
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

                {/* Prescription Info */}
                {selectedOrder.prescription && (
                  <div className="p-3 rounded bg-light border mb-3 small">
                    <h6 className="fw-bold mb-1 text-primary"><i className="bi bi-file-earmark-medical me-1"></i>Prescription Review:</h6>
                    <div>Status: <span className="badge bg-info">{selectedOrder.prescription.status}</span></div>
                    {selectedOrder.prescription.pharmacist_notes && (
                      <div className="mt-1 text-secondary">
                        <strong>Pharmacist Review Notes:</strong> {selectedOrder.prescription.pharmacist_notes}
                      </div>
                    )}
                  </div>
                )}

                <div className="text-end fw-bold fs-5 text-dark">
                  Net Amount: <span className="text-success">${selectedOrder.net_amount}</span>
                </div>
              </div>

              <div className="modal-footer border-top py-2">
                <button type="button" className="btn btn-sm btn-secondary rounded-pill px-4" onClick={() => setSelectedOrder(null)}>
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

export default MyOrders;
