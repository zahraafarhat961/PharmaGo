import React from 'react';
import { Link } from 'react-router-dom';

const BranchManagement = () => {
  return (
    <div className="card pharmago-card p-5 text-center shadow-sm">
      <i className="bi bi-info-circle text-primary fs-1 mb-3"></i>
      <h4 className="fw-bold mb-2">Branches Entity Discontinued</h4>
      <p className="text-muted col-md-6 mx-auto mb-4">
        PharmaGo operates as a 100% online digital pharmacy. Physical branches have been removed from the system in favor of centralized delivery and online inventory fulfillment.
      </p>
      <div>
        <Link to="/admin/dashboard" className="btn btn-pharmago rounded-pill px-4">
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default BranchManagement;
