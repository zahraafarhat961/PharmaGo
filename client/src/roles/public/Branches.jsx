import React from 'react';
import { Link } from 'react-router-dom';

const Branches = () => {
  return (
    <div>
      {/* Header */}
      <section className="pharmago-header py-5 text-white">
        <div className="container py-4 text-center">
          <span className="badge bg-light text-dark px-3 py-1 rounded-pill fw-semibold mb-2">100% Online Dispensary</span>
          <h1 className="display-4 fw-bold">Online Pharmacy Network</h1>
          <p className="lead text-white-50 col-lg-7 mx-auto">
            PharmaGo operates as a fully digital online pharmacy with direct doorstep home delivery.
          </p>
        </div>
      </section>

      {/* Online Services Notice */}
      <section className="py-5 bg-light">
        <div className="container text-center py-4">
          <div className="card pharmago-card p-5 border-0 shadow-sm mx-auto col-lg-8">
            <i className="bi bi-truck fs-1 text-primary mb-3"></i>
            <h3 className="fw-bold mb-2">Doorstep Delivery Nationwide</h3>
            <p className="text-muted lead fs-6 mb-4">
              Physical branch queues are a thing of the past. Order online, attach doctor prescriptions directly to your cart items, and receive verified medications fast.
            </p>
            <div className="d-flex justify-content-center gap-3">
              <Link to="/products" className="btn btn-pharmago rounded-pill px-4">Browse Catalog</Link>
              <Link to="/order-online" className="btn btn-outline-secondary rounded-pill px-4">Order Online Info</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Branches;
