import React from 'react';

const AboutUs = () => {
  // Purely hardcoded public content - no database tables or API calls needed
  const story = {
    title: 'Pioneering Accessible Community Healthcare Since 2012',
    subtitle: 'Dedicated to patient safety, clinical excellence, and transparent healthcare services.',
    content_body: 'At PharmaGo, we believe that modern community pharmacy is more than dispensing pills. Our team of certified clinical pharmacists, digital technologists, and health consultants work together to deliver personalized medication therapy management, chronic illness support, and cost-effective generic alternatives. With our 100% online pharmacy and intuitive digital platform, high-standard healthcare is always within reach.',
    image_url: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=800&auto=format&fit=crop&q=80'
  };

  const values = {
    title: 'Our Core Clinical Values',
    subtitle: 'Clinical Integrity • Accessible Care • Patient Confidentiality',
    content_body: 'Every prescription is checked for clinical appropriateness, drug interactions, and proper dosing. We uphold rigorous patient privacy standards under HIPAA and never compromise on medication storage or cold-chain integrity.'
  };

  return (
    <div>
      {/* Banner */}
      <section className="pharmago-header py-5 text-white">
        <div className="container py-4 text-center">
          <span className="badge bg-light text-dark px-3 py-1 rounded-pill fw-semibold mb-2">Our Mission</span>
          <h1 className="display-4 fw-bold">About PharmaGo</h1>
          <p className="lead text-white-50 col-lg-8 mx-auto">
            Transforming pharmacy care with modern technology, clinical rigor, and compassionate community service.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-5 bg-white">
        <div className="container py-lg-4">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="text-primary fw-semibold small text-uppercase">Our Story</span>
              <h2 className="fw-bold mb-3">{story.title}</h2>
              <p className="lead text-muted fs-6 mb-4">{story.subtitle}</p>
              <p className="text-secondary" style={{ lineHeight: '1.8' }}>{story.content_body}</p>

              <div className="row mt-4 g-3">
                <div className="col-sm-6">
                  <div className="p-3 rounded bg-light border">
                    <h4 className="fw-bold text-primary mb-1">100%</h4>
                    <span className="small text-muted">Licensed Clinical Pharmacists</span>
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="p-3 rounded bg-light border">
                    <h4 className="fw-bold text-primary mb-1">24/7</h4>
                    <span className="small text-muted">Emergency & Downtown Support</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <img
                src={story.image_url}
                alt="PharmaGo Pharmacist"
                className="img-fluid rounded-4 shadow-lg border"
                style={{ width: '100%', maxHeight: '450px', objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Clinical Values */}
      <section className="py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <span className="text-primary fw-semibold small text-uppercase">Guiding Principles</span>
            <h2 className="fw-bold">{values.title}</h2>
            <p className="text-muted col-lg-6 mx-auto">{values.subtitle}</p>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="card pharmago-card p-4 h-100 text-center">
                <div className="fs-1 text-primary mb-3">
                  <i className="bi bi-shield-check"></i>
                </div>
                <h5 className="fw-bold mb-2">Clinical Safety First</h5>
                <p className="small text-muted mb-0">
                  Every order undergoes strict checks against contraindications, allergies, and dosage calculations before dispensing.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card pharmago-card p-4 h-100 text-center">
                <div className="fs-1 text-primary mb-3">
                  <i className="bi bi-piggy-bank"></i>
                </div>
                <h5 className="fw-bold mb-2">Generic Affordability</h5>
                <p className="small text-muted mb-0">
                  We empower patients by transparently presenting bioequivalent generic medicines that save families up to 60%.
                </p>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card pharmago-card p-4 h-100 text-center">
                <div className="fs-1 text-primary mb-3">
                  <i className="bi bi-lock-fill"></i>
                </div>
                <h5 className="fw-bold mb-2">Patient Privacy</h5>
                <p className="small text-muted mb-0">
                  Medical information, consultations, and health questionnaires are encrypted and strictly protected.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutUs;
