import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [catRes, prodRes, servRes] = await Promise.all([
          api.get('/public/categories'),
          api.get('/public/products?limit=8'),
          api.get('/public/services')
        ]);

        if (catRes.data.success) setCategories(catRes.data.data);
        if (prodRes.data.success) setFeaturedProducts(prodRes.data.data.slice(0, 8));
        if (servRes.data.success) setServices(servRes.data.data.slice(0, 6));
      } catch (err) {
        console.error('Error loading home data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const handleProductAction = (product) => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=/products`);
    } else {
      addToCart(product, 1);
      alert(`"${product.name}" added to your cart!`);
    }
  };

  const fallbackServices = [
    { id: 's1', icon: 'bi-file-earmark-medical', title: 'Prescriptions', short_description: 'Refills, transfers and new prescriptions, filled quickly and checked twice by a pharmacist.' },
    { id: 's2', icon: 'bi-truck', title: 'Home delivery', short_description: 'Free same-day delivery across the city, in discreet packaging, right to your door.' },
    { id: 's3', icon: 'bi-shield-plus', title: 'Vaccinations', short_description: 'Flu, travel and routine vaccines from trained staff. Walk in or book a time.' },
    { id: 's4', icon: 'bi-clipboard2-pulse', title: 'Medication reviews', short_description: 'Sit down with a pharmacist to check interactions, simplify your schedule and save money.' },
    { id: 's5', icon: 'bi-heart-pulse', title: 'Health checks', short_description: 'Blood pressure, glucose and cholesterol screening with results explained on the spot.' },
    { id: 's6', icon: 'bi-capsule', title: 'Wellness & care', short_description: 'Vitamins, skincare, first aid and essentials, with honest advice on what you need.' }
  ];

  const displayedServices = services.length > 0 ? services : fallbackServices;

  return (
    <div>
      {/* 1. Dark Concept Hero */}
      <section className="ng-hero">
        <div className="container position-relative">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <h1 className="ng-hero-title mb-3">
                Modern pharmacy care, without the wait.
              </h1>
              <p className="ng-hero-lead mb-4">
                Refill prescriptions in minutes, talk to a real pharmacist, and get your medicines delivered the same day.
              </p>
              <div className="d-flex flex-wrap gap-3 mt-4">
                <Link to="/order-online" className="btn btn-pharmago">
                  Refill a prescription
                </Link>
                <Link to="/services" className="btn btn-hero-light">
                  Explore services
                </Link>
                <Link to="/products" className="btn btn-rose">
                  Browse medicines
                </Link>
              </div>

              <div className="ng-trust">
                <div><b>15 min</b>average wait</div>
                <div><b>Same day</b>free delivery</div>
                <div><b>4.9/5</b>customer rating</div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="ng-panel" aria-hidden="true">
                <h3 className="h5 fw-bold mb-3">Your prescriptions</h3>
                <div className="ng-panel-item">
                  <div className="ng-panel-dot"></div>
                  <div>
                    <b className="d-block" style={{ fontSize: '0.98rem', lineHeight: 1.3 }}>Metformin 500 mg</b>
                    <span className="small" style={{ color: 'var(--muted)' }}>Refill requested today</span>
                  </div>
                  <div className="ng-status wait">Preparing</div>
                </div>
                <div className="ng-panel-item">
                  <div className="ng-panel-dot"></div>
                  <div>
                    <b className="d-block" style={{ fontSize: '0.98rem', lineHeight: 1.3 }}>Vitamin D3</b>
                    <span className="small" style={{ color: 'var(--muted)' }}>Packed and checked</span>
                  </div>
                  <div className="ng-status">Ready</div>
                </div>
                <div className="ng-panel-item">
                  <div className="ng-panel-dot"></div>
                  <div>
                    <b className="d-block" style={{ fontSize: '0.98rem', lineHeight: 1.3 }}>Amoxicillin 250 mg</b>
                    <span className="small" style={{ color: 'var(--muted)' }}>Out for delivery</span>
                  </div>
                  <div className="ng-status">On the way</div>
                </div>
                <div className="ng-float">Text alert sent to you</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Services */}
      <section className="py-5 my-4">
        <div className="container py-3">
          <div className="mb-5">
            <h2 className="display-6 fw-bold mb-2" style={{ maxWidth: '22ch' }}>
              Everything your health routine needs
            </h2>
            <p className="mb-0" style={{ color: 'var(--muted)', maxWidth: '54ch' }}>
              From a quick refill to a full medication review, our team handles it with care.
            </p>
          </div>

          <div className="row g-4">
            {displayedServices.map((s, idx) => {
              const toneClass = idx % 3 === 1 ? 'amber' : idx % 3 === 2 ? 'navy' : '';
              return (
                <div key={s.id || idx} className="col-md-6 col-lg-4">
                  <article className="card pharmago-card p-4 h-100">
                    <div className={`ng-ico ${toneClass}`}>
                      <i className={`bi ${s.icon || 'bi-heart-pulse'}`}></i>
                    </div>
                    <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                      <h3 className="h5 fw-bold mb-0">{s.title}</h3>
                      {s.service_badge && (
                        <span className="badge bg-primary-subtle rounded-pill small">{s.service_badge}</span>
                      )}
                    </div>
                    <p className="mb-3 small" style={{ color: 'var(--muted)' }}>
                      {s.short_description}
                    </p>
                    <Link to="/services" className="mt-auto fw-bold small text-primary text-decoration-none">
                      Learn more <i className="bi bi-arrow-right ms-1"></i>
                    </Link>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. How it works (Soft Blush Sky Band) */}
      <section className="ng-how-section">
        <div className="container">
          <div className="mb-5">
            <h2 className="display-6 fw-bold mb-2" style={{ maxWidth: '22ch' }}>
              Refill in four simple steps
            </h2>
            <p className="mb-0" style={{ color: 'var(--muted)', maxWidth: '54ch' }}>
              No waiting in line. Start online or by phone and we handle the rest.
            </p>
          </div>

          <div className="row g-4">
            <div className="col-md-6 col-lg-3">
              <div className="ng-step-card">
                <div className="ng-step-num">1</div>
                <h3 className="h5 fw-bold mb-2">Send your request</h3>
                <p className="small mb-0" style={{ color: 'var(--muted)' }}>
                  Enter your prescription number or upload a photo of the label.
                </p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="ng-step-card">
                <div className="ng-step-num crimson">2</div>
                <h3 className="h5 fw-bold mb-2">We check it</h3>
                <p className="small mb-0" style={{ color: 'var(--muted)' }}>
                  A pharmacist reviews your medicine, dose and any interactions.
                </p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="ng-step-card">
                <div className="ng-step-num amber">3</div>
                <h3 className="h5 fw-bold mb-2">Get an alert</h3>
                <p className="small mb-0" style={{ color: 'var(--muted)' }}>
                  We notify you the moment your order is packed and ready.
                </p>
              </div>
            </div>
            <div className="col-md-6 col-lg-3">
              <div className="ng-step-card">
                <div className="ng-step-num wine">4</div>
                <h3 className="h5 fw-bold mb-2">Same-day delivery</h3>
                <p className="small mb-0" style={{ color: 'var(--muted)' }}>
                  Temperature-controlled delivery brought straight to your door.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Categories & Featured Products */}
      <section className="py-5 my-3 bg-white">
        <div className="container py-3">
          {categories.length > 0 && (
            <div className="mb-5">
              <div className="d-flex justify-content-between align-items-end mb-4">
                <div>
                  <span className="text-primary fw-bold small text-uppercase">Catalog</span>
                  <h2 className="fw-bold mb-0">Explore Categories</h2>
                </div>
                <Link to="/products" className="btn btn-pharmago-outline btn-sm">
                  View All <i className="bi bi-arrow-right ms-1"></i>
                </Link>
              </div>

              <div className="row g-3">
                {categories.map((cat) => (
                  <div key={cat.id} className="col-lg-2 col-md-4 col-6">
                    <Link
                      to={`/products?category=${cat.slug}`}
                      className="card pharmago-card text-center p-3 text-decoration-none h-100"
                    >
                      <div className="fs-2 text-primary mb-2">
                        <i className={`bi ${cat.icon || 'bi-capsule'}`}></i>
                      </div>
                      <h6 className="fw-bold text-dark mb-1 small">{cat.name}</h6>
                      <small style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>
                        {cat.description?.slice(0, 42)}...
                      </small>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <span className="text-primary fw-bold small text-uppercase">Direct from Pharmacy</span>
              <h2 className="fw-bold mb-0">Featured Medications &amp; Essentials</h2>
            </div>
            <Link to="/products" className="btn btn-pharmago-outline btn-sm">
              Browse All Products
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
            </div>
          ) : (
            <div className="row g-4">
              {featuredProducts.map((p) => (
                <div key={p.id} className="col-lg-3 col-md-6">
                  <div className="card pharmago-card h-100 d-flex flex-column">
                    <div className="position-relative p-3 text-center bg-white" style={{ height: '180px', borderBottom: '1px solid var(--line)' }}>
                      <img
                        src={p.image_url || '/uploads/fallback.png'}
                        alt={p.name}
                        onError={(e) => { e.currentTarget.src = '/uploads/fallback.png'; }}
                        style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                      />
                      <div className="position-absolute top-0 start-0 m-2">
                        {p.prescription_required ? (
                          <span className="badge badge-rx">Rx Required</span>
                        ) : (
                          <span className="badge badge-otc">OTC Available</span>
                        )}
                      </div>
                    </div>

                    <div className="card-body p-3 d-flex flex-column">
                      <small className="fw-semibold" style={{ color: 'var(--muted)' }}>{p.brand || 'PharmaGo Verified'}</small>
                      <h6 className="fw-bold mb-1 text-truncate" title={p.name}>{p.name}</h6>
                      <small className="mb-2" style={{ color: 'var(--muted)' }}>
                        {p.dosage_form} • {p.strength || p.package_size}
                      </small>

                      <div className="mt-auto pt-2 d-flex justify-content-between align-items-center" style={{ borderTop: '1px solid var(--line)' }}>
                        <div>
                          {p.discount_price ? (
                            <>
                              <span className="fw-bold text-primary fs-5">${p.discount_price}</span>
                              <small className="text-muted text-decoration-line-through ms-2">${p.price}</small>
                            </>
                          ) : (
                            <span className="fw-bold text-dark fs-5">${p.price}</span>
                          )}
                        </div>

                        <button
                          onClick={() => handleProductAction(p)}
                          className="btn btn-sm btn-pharmago px-3 py-2"
                          title={isAuthenticated ? 'Add to Cart' : 'Login required to purchase'}
                        >
                          <i className="bi bi-cart-plus me-1"></i>
                          {isAuthenticated ? 'Add' : 'Order'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Why PharmaGo */}
      <section className="py-5 my-4">
        <div className="container py-3">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <h2 className="display-6 fw-bold mb-3" style={{ maxWidth: '20ch' }}>
                Care that feels personal, not transactional
              </h2>
              <p style={{ color: 'var(--muted)', maxWidth: '52ch' }}>
                We combine clinical expertise with fast digital tools, taking the time to answer your questions properly.
              </p>
              <ul className="ng-checks">
                <li>
                  <strong>Private clinical consultations</strong>
                  Confidential pharmacist guidance for sensitive questions and medication interactions.
                </li>
                <li>
                  <strong>Generic &amp; insurance savings</strong>
                  Compare certified generic alternatives and find the lowest price on your medicines.
                </li>
                <li>
                  <strong>Smart refill reminders</strong>
                  Automated alerts and health check tools so you stay on top of your routine.
                </li>
              </ul>
              <div className="mt-4">
                <Link to="/customer/health-check" className="btn btn-pharmago">
                  <i className="bi bi-heart-pulse me-2"></i>Check Your Health Risk
                </Link>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="ng-band">
                <div><b>20+</b><span>years of clinical pharmacy standards</span></div>
                <div><b>12k</b><span>patients &amp; families served</span></div>
                <div><b>98%</b><span>of orders dispatched on time</span></div>
                <div><b>7 days</b><span>a week, online &amp; responsive</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Visit / Ready when you are */}
      <section className="ng-visit">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <h2 className="display-6 fw-bold text-white mb-3">Ready when you are</h2>
              <p className="ng-hero-lead mb-4">
                Call, message or order online. Our pharmacists are happy to help with anything from a refill to a quick clinical question.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/order-online" className="btn btn-rose">
                  Start an online order
                </Link>
                <Link to="/contact" className="btn btn-hero-light">
                  Send a message
                </Link>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="ng-info-box">
                <h3 className="h5 fw-bold text-white mb-3">Pharmacy support hours</h3>
                <table className="ng-hours">
                  <tbody>
                    <tr><td>Monday to Friday</td><td>8:00 am – 9:00 pm</td></tr>
                    <tr><td>Saturday</td><td>9:00 am – 7:00 pm</td></tr>
                    <tr><td>Sunday</td><td>10:00 am – 4:00 pm</td></tr>
                  </tbody>
                </table>
                <p className="mt-4 mb-0 small" style={{ color: '#c9bfca' }}>
                  100% Online Digital Community Pharmacy • Same-Day Delivery<br />
                  care@pharmago.example
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
