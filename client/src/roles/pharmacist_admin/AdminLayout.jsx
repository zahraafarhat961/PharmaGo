import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminLayout = () => {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { to: '/admin/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
    { to: '/admin/products', icon: 'bi-capsule', label: 'Products' },
    { to: '/admin/inventory', icon: 'bi-box-seam-fill', label: 'Inventory' },
    { to: '/admin/orders', icon: 'bi-cart-check-fill', label: 'Orders' },
    { to: '/admin/prescriptions', icon: 'bi-file-earmark-medical-fill', label: 'Prescriptions' },
    { to: '/admin/customers', icon: 'bi-people-fill', label: 'Customers' },
    { to: '/admin/health-content', icon: 'bi-heart-pulse-fill', label: 'Health Checks' },
    { to: '/admin/comparisons', icon: 'bi-arrow-left-right', label: 'Comparisons' },
    { to: '/admin/ai-chatbot', icon: 'bi-robot', label: 'AI Chatbot' },
    { to: '/admin/refills', icon: 'bi-alarm-fill', label: 'Refills' },
    { to: '/admin/consultations', icon: 'bi-chat-dots-fill', label: 'Consultations' },
    { to: '/admin/content', icon: 'bi-layout-text-window-reverse', label: 'Site Content' },
    { to: '/admin/reports', icon: 'bi-graph-up-arrow', label: 'Reports' }
  ];

  return (
    <div className="container-fluid py-4 min-vh-100 admin-portal-shell" style={{ backgroundColor: 'var(--snow)' }}>
      <div className="row g-4 align-items-start">
        {/* Admin Navigation Sidebar */}
        <div className="col-xl-2 col-lg-3 admin-sidebar-sticky">
          <div className="admin-sidebar-card p-3 shadow-sm">
            <div className="d-flex align-items-center justify-content-between gap-2 pb-lg-3 mb-lg-3 border-bottom-lg">
              <div className="d-flex align-items-center gap-2 overflow-hidden">
                <span className="pharmago-pill-mark" aria-hidden="true"></span>
                <div className="overflow-hidden">
                  <h6 className="fw-bold mb-0 text-truncate">PharmaGo Portal</h6>
                  <small className="badge text-capitalize" style={{ backgroundColor: 'var(--cobalt)', color: '#fff' }}>
                    {user?.role}
                  </small>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary d-lg-none rounded-3 px-2 py-1"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label="Toggle admin navigation"
              >
                <i className={`bi ${mobileMenuOpen ? 'bi-x-lg' : 'bi-list'} fs-5`}></i>
              </button>
            </div>

            <nav className={`nav flex-column gap-1 mt-3 mt-lg-0 ${mobileMenuOpen ? 'd-flex' : 'd-none d-lg-flex'}`}>
              {navItems.map((item, idx) => (
                <NavLink
                  key={idx}
                  to={item.to}
                  end={item.to === '/admin/dashboard'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `nav-link admin-nav-link rounded-3 px-3 py-2 d-flex align-items-center gap-2 small ${
                      isActive ? 'active shadow-sm' : ''
                    }`
                  }
                >
                  <i className={`bi ${item.icon}`}></i>
                  <span className="text-truncate">{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        {/* Dynamic Admin View */}
        <div className="col-xl-10 col-lg-9">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
