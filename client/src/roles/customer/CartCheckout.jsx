import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const CartCheckout = () => {
  const { cartItems, updateQuantity, removeFromCart, clearCart, subtotal, hasPrescriptionItems } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState('');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [orderNotes, setOrderNotes] = useState('');

  // Prescription upload fields if needed
  const [doctorName, setDoctorName] = useState('');
  const [prescriptionNotes, setPrescriptionNotes] = useState('');
  const [prescriptionFile, setPrescriptionFile] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const deliveryFee = subtotal > 50 || cartItems.length === 0 ? 0 : 3.00;
  const netTotal = subtotal + deliveryFee;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (cartItems.length === 0) {
      setErrorMsg('Your shopping cart is empty.');
      return;
    }

    if (!shippingAddress.trim() || !contactPhone.trim()) {
      setErrorMsg('Please provide a delivery address and contact phone number.');
      return;
    }

    if (hasPrescriptionItems && !prescriptionFile) {
      setErrorMsg('Your cart contains prescription medications. Please attach a doctor prescription file/photo.');
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('items', JSON.stringify(cartItems.map(i => ({ product_id: i.id, quantity: i.quantity }))));
      formData.append('shipping_address', shippingAddress);
      formData.append('contact_phone', contactPhone);
      formData.append('payment_method', paymentMethod);
      formData.append('order_notes', orderNotes);

      if (prescriptionFile) {
        formData.append('prescription_file', prescriptionFile);
        formData.append('doctor_name', doctorName);
        formData.append('prescription_notes', prescriptionNotes);
      }

      const res = await api.post('/customer/orders', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        setConfirmedOrder(res.data.order);
        clearCart();
      }
    } catch (err) {
      console.error('Order placement error:', err);
      setErrorMsg(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Order Confirmation View
  if (confirmedOrder) {
    return (
      <div className="card pharmago-card p-5 text-center my-4 shadow-sm">
        <div className="p-3 bg-success-subtle text-success rounded-circle d-inline-block mx-auto mb-3" style={{ width: '80px', height: '80px', fontSize: '2.5rem' }}>
          <i className="bi bi-check2-circle"></i>
        </div>
        <h2 className="fw-bold mb-2">Order Confirmed!</h2>
        <p className="lead text-muted mb-3">Thank you for ordering with PharmaGo.</p>
        <div className="p-3 bg-light rounded-3 col-md-6 mx-auto mb-4 border text-start small">
          <div className="d-flex justify-content-between mb-2">
            <span className="text-muted">Order Reference:</span>
            <strong className="text-dark">{confirmedOrder.order_number || `#ORD-${confirmedOrder.id}`}</strong>
          </div>
          <div className="d-flex justify-content-between mb-2">
            <span className="text-muted">Total Amount:</span>
            <strong className="text-success">${confirmedOrder.net_amount}</strong>
          </div>
          <div className="d-flex justify-content-between">
            <span className="text-muted">Order Status:</span>
            <span className="badge bg-warning text-dark">{confirmedOrder.order_status}</span>
          </div>
          {confirmedOrder.prescription_required && (
            <div className="mt-2 pt-2 border-top text-danger">
              <i className="bi bi-info-circle me-1"></i> A registered clinical pharmacist is verifying your prescription.
            </div>
          )}
        </div>
        <div className="d-flex justify-content-center gap-3">
          <Link to="/customer/orders" className="btn btn-pharmago rounded-pill px-4">
            View My Orders
          </Link>
          <Link to="/products" className="btn btn-outline-secondary rounded-pill px-4">
            Continue Browsing
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex flex-column gap-4">
      {/* Title */}
      <div>
        <h3 className="fw-bold mb-1">Shopping Cart & Secure Checkout</h3>
        <p className="text-muted small">Review your selected medicines, enter delivery details, and confirm order.</p>
      </div>

      {errorMsg && (
        <div className="alert alert-danger py-2 small d-flex align-items-center gap-2" role="alert">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <span>{errorMsg}</span>
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="card pharmago-card p-5 text-center shadow-sm">
          <i className="bi bi-cart-x fs-1 text-muted mb-3"></i>
          <h4 className="fw-bold">Your Cart is Empty</h4>
          <p className="text-muted small mb-4">You have not added any medicines or health products to your shopping cart.</p>
          <div>
            <Link to="/products" className="btn btn-pharmago px-4 rounded-pill">
              Browse Products Catalog
            </Link>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          {/* Cart Items List */}
          <div className="col-lg-7">
            <div className="card pharmago-card p-4 shadow-sm mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                <h5 className="fw-bold mb-0">Items in Cart ({cartItems.length})</h5>
                <button onClick={clearCart} className="btn btn-sm btn-link text-danger text-decoration-none p-0">
                  <i className="bi bi-trash me-1"></i>Clear Cart
                </button>
              </div>

              <div className="d-flex flex-column gap-3">
                {cartItems.map((item) => (
                  <div key={item.id} className="p-3 rounded bg-light border d-flex align-items-center gap-3">
                    <img
                      src={item.image_url || '/uploads/fallback.png'}
                      alt={item.name}
                      onError={(e) => { e.currentTarget.src = '/uploads/fallback.png'; }}
                      style={{ width: '60px', height: '60px', objectFit: 'contain' }}
                      className="bg-white rounded p-1 border"
                    />

                    <div className="flex-grow-1 overflow-hidden">
                      <h6 className="fw-bold mb-0 text-truncate">{item.name}</h6>
                      <small className="text-muted d-block">{item.brand} • {item.dosage_form}</small>
                      {item.prescription_required ? (
                        <span className="badge badge-rx">Rx Required</span>
                      ) : (
                        <span className="badge badge-otc">OTC</span>
                      )}
                    </div>

                    <div className="text-end">
                      <span className="fw-bold text-dark d-block">
                        ${(item.discount_price || item.price) * item.quantity}
                      </span>
                      <small className="text-muted">${item.discount_price || item.price} each</small>
                    </div>

                    {/* Quantity controls */}
                    <div className="d-flex align-items-center border rounded bg-white">
                      <button
                        type="button"
                        className="btn btn-sm btn-light px-2"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        -
                      </button>
                      <span className="px-2 fw-semibold small">{item.quantity}</span>
                      <button
                        type="button"
                        className="btn btn-sm btn-light px-2"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="btn btn-sm text-danger p-1"
                      onClick={() => removeFromCart(item.id)}
                      title="Remove item"
                    >
                      <i className="bi bi-x-circle fs-5"></i>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Prescription Upload Form (Visible if any cart item is prescription-required) */}
            {hasPrescriptionItems && (
              <div className="card pharmago-card p-4 border border-danger-subtle bg-danger-subtle bg-opacity-10 shadow-sm">
                <div className="d-flex align-items-center gap-2 mb-3 text-danger">
                  <i className="bi bi-file-earmark-medical-fill fs-4"></i>
                  <h5 className="fw-bold mb-0">Doctor Prescription Required</h5>
                </div>
                <p className="text-secondary small mb-3">
                  One or more medications in your cart require clinical verification. Please attach an official doctor's prescription.
                </p>

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Doctor / Clinic Name</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Dr. John Smith"
                      value={doctorName}
                      onChange={(e) => setDoctorName(e.target.value)}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Attach Prescription File * (Image or PDF)</label>
                    <input
                      type="file"
                      className="form-control form-control-sm"
                      accept=".jpg,.jpeg,.png,.webp,.pdf"
                      onChange={(e) => setPrescriptionFile(e.target.files[0])}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Prescription Notes / Allergies Notice</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Optional notes for our clinical pharmacist..."
                      value={prescriptionNotes}
                      onChange={(e) => setPrescriptionNotes(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Checkout & Delivery Form */}
          <div className="col-lg-5">
            <div className="card pharmago-card p-4 shadow-sm">
              <h5 className="fw-bold mb-3 pb-2 border-bottom">Delivery & Payment</h5>

              <form onSubmit={handlePlaceOrder} className="d-flex flex-column gap-3">
                <div className="p-2 bg-primary-subtle text-primary rounded small d-flex align-items-center gap-2">
                  <i className="bi bi-truck fs-5"></i>
                  <span><strong>Direct Online Delivery:</strong> Dispatched from our central dispensary to your address.</span>
                </div>

                <div>
                  <label className="form-label small fw-semibold">Delivery Address *</label>
                  <textarea
                    rows="2"
                    className="form-control form-control-sm"
                    placeholder="Building name, Street, Floor, Apartment..."
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    required
                  ></textarea>
                </div>

                <div>
                  <label className="form-label small fw-semibold">Recipient Phone Number *</label>
                  <input
                    type="tel"
                    className="form-control form-control-sm"
                    placeholder="+961 70 123 456"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="form-label small fw-semibold">Payment Method *</label>
                  <select
                    className="form-select form-select-sm"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="Cash on Delivery">Cash on Delivery (COD)</option>
                    <option value="Credit Card">Credit Card on Delivery / POS</option>
                    <option value="Insurance">Health Insurance Direct Billing</option>
                  </select>
                </div>

                <div>
                  <label className="form-label small fw-semibold">Special Delivery Notes</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="e.g. Ring the bell twice, leave with security"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                  />
                </div>

                {/* Price Breakdown */}
                <div className="p-3 rounded bg-light border mt-2 small">
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Subtotal:</span>
                    <strong className="text-dark">${subtotal.toFixed(2)}</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Delivery Fee:</span>
                    <span>
                      {deliveryFee === 0 ? <strong className="text-success">FREE (Orders &gt; $50)</strong> : `$${deliveryFee.toFixed(2)}`}
                    </span>
                  </div>
                  <hr className="my-2" />
                  <div className="d-flex justify-content-between fs-6">
                    <strong className="text-dark">Total Net Amount:</strong>
                    <strong className="text-primary fs-5">${netTotal.toFixed(2)}</strong>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-pharmago w-100 py-2 rounded-pill fw-semibold mt-2"
                  disabled={submitting}
                >
                  {submitting ? 'Verifying & Placing Order...' : `Confirm & Place Order ($${netTotal.toFixed(2)})`}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartCheckout;
