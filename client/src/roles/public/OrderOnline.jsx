import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const OrderOnline = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      {/* Header */}
      <section className="pharmago-header py-5 text-white">
        <div className="container py-4 text-center">
          <span className="badge bg-warning text-dark px-3 py-1 rounded-pill fw-bold mb-2">Simple & Fast</span>
          <h1 className="display-4 fw-bold">Order Medications Online</h1>
          <p className="lead text-white-50 col-lg-7 mx-auto">
            Order prescription medicines and everyday healthcare essentials online with delivery in under 60 minutes.
          </p>
          <div className="mt-4 d-flex justify-content-center gap-3">
            <Link to="/products" className="btn btn-light btn-lg rounded-pill px-4 fw-bold text-dark shadow">
              <i className="bi bi-capsule me-2 text-primary"></i> Go to Browse Products
            </Link>
            {!isAuthenticated && (
              <Link to="/login?redirect=/products" className="btn btn-outline-light btn-lg rounded-pill px-4 fw-semibold">
                Login to Order
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-5 bg-white">
        <div className="container py-lg-4">
          <div className="text-center mb-5">
            <span className="text-primary fw-semibold small text-uppercase">Seamless Workflow</span>
            <h2 className="fw-bold">How Online Ordering Works</h2>
            <p className="text-muted col-lg-6 mx-auto">Designed for patient safety and regulatory compliance.</p>
          </div>

          <div className="row g-4 text-center">
            <div className="col-md-4">
              <div className="card pharmago-card p-4 h-100">
                <div className="fs-1 text-primary mb-3">
                  <i className="bi bi-search"></i>
                </div>
                <h4 className="fw-bold mb-2">1. Browse Products</h4>
                <p className="text-muted small">
                  Explore our verified catalog of prescription medicines, OTC drugs, vitamins, and healthcare devices. Compare prices and generic alternatives.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card pharmago-card p-4 h-100">
                <div className="fs-1 text-primary mb-3">
                  <i className="bi bi-person-check-fill"></i>
                </div>
                <h4 className="fw-bold mb-2">2. Log In or Sign Up</h4>
                <p className="text-muted small">
                  To safeguard patient records, orders require a Customer Account. If ordering prescription medicines, simply attach your doctor's script.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card pharmago-card p-4 h-100">
                <div className="fs-1 text-primary mb-3">
                  <i className="bi bi-truck"></i>
                </div>
                <h4 className="fw-bold mb-2">3. Fast Pharmacist Dispatch</h4>
                <p className="text-muted small">
                  Our licensed pharmacists review your order for dosage accuracy and dispatch sealed, temperature-controlled delivery directly to your door.
                </p>
              </div>
            </div>
          </div>

          <div className="text-center mt-5">
            <Link to="/products" className="btn btn-pharmago btn-lg px-5 rounded-pill shadow">
              Start Browsing Catalog Now <i className="bi bi-arrow-right ms-2"></i>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default OrderOnline;
