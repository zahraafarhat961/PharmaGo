import React from 'react';
import { Link } from 'react-router-dom';

const DEFAULT_SERVICES = [
  {
    id: 1,
    title: 'Medication Delivery',
    short_description: 'Fast temperature-controlled delivery directly to your home or office.',
    detailed_content: 'Our dedicated pharmacy delivery ensures your prescription and OTC items reach you safely in sealed packaging.',
    icon: 'bi-truck',
    service_badge: 'Fast Delivery'
  },
  {
    id: 2,
    title: 'Pharmacist Clinical Consultations',
    short_description: 'Private clinical advice from licensed pharmacists whenever you need guidance.',
    detailed_content: 'Ask questions regarding drug interactions, dosage adjustments, and alternative generic treatments directly through our secure platform.',
    icon: 'bi-chat-heart',
    service_badge: 'Clinical Advice'
  },
  {
    id: 3,
    title: 'Chronic Refill & Auto-Reminders',
    short_description: 'Automated refill notifications so you never miss an essential daily dose.',
    detailed_content: 'Set recurring schedules, monitor next refill dates, and place 1-click refills before your medications run out.',
    icon: 'bi-alarm',
    service_badge: 'Automated'
  },
  {
    id: 4,
    title: 'Health Screening & BMI Calculator',
    short_description: 'Digital health assessment and trend tracking for wellness.',
    detailed_content: 'Complete our health checks for BMI and blood pressure risk factors with records saved to your personal profile.',
    icon: 'bi-activity',
    service_badge: 'Digital Screening'
  }
];

const Services = () => {
  return (
    <div>
      {/* Header */}
      <section className="pharmago-header py-5 text-white">
        <div className="container py-4 text-center">
          <span className="badge bg-light text-dark px-3 py-1 rounded-pill fw-semibold mb-2">Our Healthcare Services</span>
          <h1 className="display-4 fw-bold">Comprehensive Pharmacy Care</h1>
          <p className="lead text-white-50 col-lg-7 mx-auto">
            From temperature-controlled medication delivery to clinical consultations and digital health screening.
          </p>
        </div>
      </section>

      {/* Services List */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="row g-4">
            {DEFAULT_SERVICES.map((s) => (
              <div key={s.id} className="col-lg-6 col-md-6">
                <div className="card pharmago-card p-4 h-100 d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div
                      className="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary-subtle text-primary fs-3 flex-shrink-0"
                      style={{ width: '60px', height: '60px' }}
                    >
                      <i className={`bi ${s.icon || 'bi-heart-pulse'}`}></i>
                    </div>
                    <span className="badge bg-success-subtle text-success border">{s.service_badge}</span>
                  </div>

                  <h4 className="fw-bold mb-2">{s.title}</h4>
                  <p className="text-muted small mb-3">{s.short_description}</p>
                  <p className="text-secondary small mb-4" style={{ lineHeight: '1.6' }}>
                    {s.detailed_content}
                  </p>

                  <div className="mt-auto pt-3 border-top d-flex align-items-center gap-2">
                    <Link
                      to="/products"
                      className="btn btn-sm btn-pharmago rounded-pill d-inline-flex align-items-center justify-content-center px-3 py-0"
                      style={{ height: '38px' }}
                    >
                      Access Online
                    </Link>
                    <Link
                      to="/contact"
                      className="btn btn-sm btn-outline-secondary rounded-pill d-inline-flex align-items-center justify-content-center px-3 py-0"
                      style={{ height: '38px' }}
                    >
                      Inquire
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Free Health Assessment Feature Box */}
      <section className="py-5 bg-white border-top">
        <div className="container">
          <div className="p-5 rounded-4 bg-light border text-center">
            <span className="badge bg-primary text-white px-3 py-1 rounded-pill fw-bold mb-2">Free Patient Health Tool</span>
            <h2 className="fw-bold mb-3">Check Your Health Assessment</h2>
            <p className="text-muted col-lg-7 mx-auto mb-4">
              Monitor vital indicators including BMI, cardiovascular risks, and blood pressure using our digital calculator.
            </p>
            <Link to="/customer/health-check" className="btn btn-pharmago btn-lg px-4 rounded-pill">
              Launch Health Check Hub
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Services;
