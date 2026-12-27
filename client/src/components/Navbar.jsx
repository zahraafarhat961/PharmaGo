import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, isAuthenticated, logout, isAdminOrPharmacist, isCustomer } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar navbar-expand-xl navbar-dark pharmago-navbar sticky-top py-2">
      <div className="container-fluid px-3 px-xl-5">
        {/* Brand Logo */}
        <Link className="navbar-brand d-flex align-items-center fw-bold text-white fs-4 text-nowrap flex-shrink-0 font-head" to={isAuthenticated && isAdminOrPharmacist ? '/admin/dashboard' : isAuthenticated && isCustomer ? '/customer/dashboard' : '/'}>
          <span>PharmaGo</span>
        </Link>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler border-0 shadow-none text-white"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#pharmagoNav"
          aria-controls="pharmagoNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Nav Links */}
        <div className="collapse navbar-collapse" id="pharmagoNav">
          <ul className="navbar-nav me-auto mb-2 mb-xl-0 ms-xl-4 gap-1">
            {isAuthenticated && isCustomer ? (
              <>
                <li className="nav-item">
                  <NavLink className={({ isActive }) => `nav-link text-nowrap px-2 ${isActive ? 'active-nav fw-bold' : ''}`} to="/customer/dashboard">
                    Dashboard
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className={({ isActive }) => `nav-link text-nowrap px-2 ${isActive ? 'active-nav fw-bold' : ''}`} to="/products">
                    Browse Medicines
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className={({ isActive }) => `nav-link text-nowrap px-2 ${isActive ? 'active-nav fw-bold' : ''}`} to="/customer/orders">
                    My Orders
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className={({ isActive }) => `nav-link text-nowrap px-2 ${isActive ? 'active-nav fw-bold' : ''}`} to="/customer/health-check">
                    Health Check
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className={({ isActive }) => `nav-link text-nowrap px-2 ${isActive ? 'active-nav fw-bold' : ''}`} to="/customer/comparison">
                    Comparison
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className={({ isActive }) => `nav-link text-nowrap px-2 ${isActive ? 'active-nav fw-bold' : ''}`} to="/customer/refills">
                    Refills
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className={({ isActive }) => `nav-link text-nowrap px-2 ${isActive ? 'active-nav fw-bold' : ''}`} to="/customer/consultations">
                    Consultations
                  </NavLink>
                </li>
              </>
            ) : !isAdminOrPharmacist ? (
              <>
                <li className="nav-item">
                  <NavLink className={({ isActive }) => `nav-link text-nowrap px-2 ${isActive ? 'active-nav fw-bold' : ''}`} to="/">
                    Home
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className={({ isActive }) => `nav-link text-nowrap px-2 ${isActive ? 'active-nav fw-bold' : ''}`} to="/products">
                    Browse Products
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className={({ isActive }) => `nav-link text-nowrap px-2 ${isActive ? 'active-nav fw-bold' : ''}`} to="/services">
                    Services
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className={({ isActive }) => `nav-link text-nowrap px-2 ${isActive ? 'active-nav fw-bold' : ''}`} to="/about">
                    About Us
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className={({ isActive }) => `nav-link text-nowrap px-2 ${isActive ? 'active-nav fw-bold' : ''}`} to="/contact">
                    Contact Us
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className={({ isActive }) => `nav-link text-nowrap px-2 fw-semibold ${isActive ? 'active-nav' : ''}`} style={{ color: 'var(--rose)' }} to="/order-online">
                    <i className="bi bi-bag-check me-1"></i>Order Online
                  </NavLink>
                </li>
              </>
            ) : null}
          </ul>

          {/* Right Action Icons & Auth */}
          <div className="d-flex align-items-center gap-2 flex-nowrap flex-shrink-0 mt-2 mt-xl-0">
            {/* Cart Link (Public & Customer only) */}
            {!isAdminOrPharmacist && (
              <Link
                to={isAuthenticated ? "/customer/cart" : "/login?redirect=/customer/cart"}
                className="btn btn-hero-light position-relative px-3 py-2 d-flex align-items-center gap-2"
                title="Shopping Cart"
              >
                <i className="bi bi-cart3 fs-6" style={{ color: 'var(--rose)' }}></i>
                <span className="d-none d-md-inline fw-semibold small">Cart</span>
                {totalCount > 0 && (
                  <span className="badge rounded-pill" style={{ backgroundColor: 'var(--cobalt)', color: '#fff', fontSize: '0.72rem' }}>
                    {totalCount}
                  </span>
                )}
              </Link>
            )}

            {/* Authenticated user menu */}
            {isAuthenticated ? (
              <div className="dropdown">
                <button
                  className="btn btn-hero-light dropdown-toggle px-3 py-2 d-flex align-items-center gap-2"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <i className="bi bi-person-circle fs-6" style={{ color: 'var(--rose)' }}></i>
                  <span className="fw-semibold small text-truncate" style={{ maxWidth: '120px' }}>
                    {user?.full_name?.split(' ')[0] || 'My Account'}
                  </span>
                  <span className="badge border-0 small text-capitalize" style={{ backgroundColor: 'var(--rose)', color: 'var(--navy)' }}>
                    {user?.role}
                  </span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0 py-2 mt-2">
                  {isAdminOrPharmacist && (
                    <>
                      <li>
                        <Link className="dropdown-item py-2 d-flex align-items-center gap-2" to="/admin/dashboard">
                          <i className="bi bi-shield-check text-primary"></i> Admin Portal
                        </Link>
                      </li>
                      <li><hr className="dropdown-divider" /></li>
                    </>
                  )}
                  {isCustomer && (
                    <>
                      <li>
                        <Link className="dropdown-item py-2 d-flex align-items-center gap-2" to="/customer/dashboard">
                          <i className="bi bi-speedometer2 text-primary"></i> Customer Dashboard
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item py-2 d-flex align-items-center gap-2" to="/customer/health-check">
                          <i className="bi bi-heart-pulse text-danger"></i> Check Your Health
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item py-2 d-flex align-items-center gap-2" to="/customer/comparison">
                          <i className="bi bi-arrow-left-right text-success"></i> Medicine Comparison
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item py-2 d-flex align-items-center gap-2" to="/customer/refills">
                          <i className="bi bi-alarm text-warning"></i> Refill Reminders
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item py-2 d-flex align-items-center gap-2" to="/customer/consultations">
                          <i className="bi bi-chat-dots text-info"></i> Pharmacist Consultation
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item py-2 d-flex align-items-center gap-2" to="/customer/orders">
                          <i className="bi bi-box-seam text-secondary"></i> My Orders
                        </Link>
                      </li>
                      <li>
                        <Link className="dropdown-item py-2 d-flex align-items-center gap-2" to="/customer/profile">
                          <i className="bi bi-person-vcard text-primary"></i> Personal Profile
                        </Link>
                      </li>
                      <li><hr className="dropdown-divider" /></li>
                    </>
                  )}

                  <li>
                    <button onClick={handleLogout} className="dropdown-item py-2 text-danger d-flex align-items-center gap-2">
                      <i className="bi bi-box-arrow-right"></i> Log Out
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link to="/login" className="btn btn-hero-light px-3 py-2 small">
                  Login
                </Link>
                <Link to="/signup" className="btn btn-rose px-3 py-2 small">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
