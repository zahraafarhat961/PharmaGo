import React, { useState } from 'react';
import api from '../../services/api';

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await api.post('/public/contact', formData);
      if (res.data.success) {
        setSuccessMsg(res.data.message);
        setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <section className="pharmago-header py-5 text-white">
        <div className="container py-4 text-center">
          <span className="badge bg-light text-dark px-3 py-1 rounded-pill fw-semibold mb-2">Get in Touch</span>
          <h1 className="display-4 fw-bold">Contact PharmaGo</h1>
          <p className="lead text-white-50 col-lg-6 mx-auto">
            Have a question about medication availability, delivery times, or health services? Our clinical team is here for you.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="row g-5">
            {/* Contact Details Card */}
            <div className="col-lg-5">
              <div className="card pharmago-card p-4 h-100">
                <h4 className="fw-bold mb-3">Pharmacy Helpline & Support</h4>
                <p className="text-muted small mb-4">
                  For clinical questions, dosage guidance, or tracking your ongoing medication delivery, reach our central support desk.
                </p>

                <div className="d-flex flex-column gap-3 mb-4">
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="d-inline-flex align-items-center justify-content-center bg-primary-subtle rounded-circle text-primary fs-4 flex-shrink-0"
                      style={{ width: '54px', height: '54px' }}
                    >
                      <i className="bi bi-telephone-fill"></i>
                    </div>
                    <div>
                      <small className="text-muted d-block">Central Helpline</small>
                      <strong className="text-dark fs-5">+961 1 200 300</strong>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="d-inline-flex align-items-center justify-content-center bg-primary-subtle rounded-circle text-primary fs-4 flex-shrink-0"
                      style={{ width: '54px', height: '54px' }}
                    >
                      <i className="bi bi-envelope-fill"></i>
                    </div>
                    <div>
                      <small className="text-muted d-block">Clinical Inquiries</small>
                      <strong className="text-dark">care@pharmago.com</strong>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="d-inline-flex align-items-center justify-content-center bg-primary-subtle rounded-circle text-primary fs-4 flex-shrink-0"
                      style={{ width: '54px', height: '54px' }}
                    >
                      <i className="bi bi-clock-fill"></i>
                    </div>
                    <div>
                      <small className="text-muted d-block">Dispensary Hours</small>
                      <strong className="text-dark">Mon - Sun: 8:00 AM - 10:00 PM (Downtown 24/7)</strong>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-3 bg-danger-subtle border border-danger-subtle text-danger small mt-auto">
                  <i className="bi bi-exclamation-octagon-fill me-1"></i>
                  <strong>Emergency Notice:</strong> If you are experiencing chest pain, severe shortness of breath, or an allergic anaphylactic shock, please dial 112 immediately.
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="col-lg-7">
              <div className="card pharmago-card p-4 p-md-5">
                <h4 className="fw-bold mb-2">Send Us an Inquiry</h4>
                <p className="text-muted small mb-4">Fill out the form below and our pharmacists will respond promptly.</p>

                {successMsg && (
                  <div className="alert alert-success d-flex align-items-center gap-2" role="alert">
                    <i className="bi bi-check-circle-fill"></i>
                    <div>{successMsg}</div>
                  </div>
                )}

                {errorMsg && (
                  <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
                    <i className="bi bi-exclamation-triangle-fill"></i>
                    <div>{errorMsg}</div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      className="form-control"
                      placeholder="e.g. John Doe"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      className="form-control"
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      className="form-control"
                      placeholder="+961..."
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Subject *</label>
                    <input
                      type="text"
                      name="subject"
                      className="form-control"
                      placeholder="e.g. Prescription inquiry"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Your Message *</label>
                    <textarea
                      name="message"
                      rows="4"
                      className="form-control"
                      placeholder="Describe your inquiry or question..."
                      value={formData.message}
                      onChange={handleChange}
                      required
                    ></textarea>
                  </div>

                  <div className="col-12 mt-4">
                    <button
                      type="submit"
                      className="btn btn-pharmago px-4 py-2 rounded-pill fw-semibold"
                      disabled={submitting}
                    >
                      {submitting ? 'Sending Message...' : 'Submit Message'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactUs;
