import React from 'react';

const InventoryExpiryManagement = () => {
  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <h3 className="fw-bold mb-1">Inventory & Stock Tracking</h3>
        <p className="text-white-50 mb-0 small">
          Central inventory and batch tracking management.
        </p>
      </div>

      <div className="card pharmago-card p-5 text-center shadow-sm">
        <div className="p-4 bg-info-subtle text-info rounded-circle d-inline-block mx-auto mb-3" style={{ width: '80px', height: '80px', fontSize: '2rem' }}>
          <i className="bi bi-info-circle"></i>
        </div>
        <h4 className="fw-bold mb-2">Inventory Entity Removed</h4>
        <p className="text-muted small mb-0 col-md-6 mx-auto">
          As requested by the updated database schema, the central inventory table has been completely removed from the system. Product catalog pricing and information are managed directly within the Products entity.
        </p>
      </div>
    </div>
  );
};

export default InventoryExpiryManagement;
