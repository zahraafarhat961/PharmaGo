import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const PersonalProfile = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    gender: 'Male',
    blood_group: '',
    notes: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [lockedProducts, setLockedProducts] = useState([]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/customer/profile');
        if (res.data.success) {
          const d = res.data.data;
          setProfile({
            full_name: d.full_name || '',
            email: d.email || '',
            phone: d.phone || '',
            date_of_birth: d.date_of_birth ? d.date_of_birth.split('T')[0] : '',
            gender: d.gender || 'Male',
            blood_group: d.blood_group || '',
            notes: d.notes || ''
          });
        }
      } catch (err) {
        console.error('Error fetching profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await api.put('/customer/profile', profile);
      if (res.data.success) {
        setSuccessMsg(res.data.message);
        setLockedProducts(res.data.locked_products || []);
        updateUser({ full_name: profile.full_name, phone: profile.phone });
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="card pharmago-card p-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  return (
    <div className="card pharmago-card p-4 p-md-5 shadow-sm">
      <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <span className="badge bg-primary-subtle text-primary border mb-1">Confidential Medical Record</span>
          <h4 className="fw-bold mb-1">Personal Profile & Health Information</h4>
          <p className="text-muted small mb-0">
            Keep your profile and personal health notes updated for our pharmacists.
          </p>
        </div>
        <div className="text-end d-none d-sm-block">
          <i className="bi bi-shield-lock-fill text-success fs-3"></i>
        </div>
      </div>

      {successMsg && (
        <div className="alert alert-success d-flex align-items-center gap-2 py-2 small" role="alert">
          <i className="bi bi-check-circle-fill"></i>
          <div>{successMsg}</div>
        </div>
      )}

      {errorMsg && (
        <div className="alert alert-danger d-flex align-items-center gap-2 py-2 small" role="alert">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <div>{errorMsg}</div>
        </div>
      )}

      {lockedProducts.length > 0 && (
        <div className="alert alert-warning border-start border-4 border-danger small" role="alert">
          <strong className="d-block mb-1">
            <i className="bi bi-shield-lock-fill text-danger me-1"></i>
            PharmaGo AI Safety Notice ({lockedProducts.length} product(s) locked for your protection):
          </strong>
          <ul className="mb-0 ps-3">
            {lockedProducts.map((lp) => (
              <li key={lp.product_id}>
                <strong>{lp.product_name}:</strong> {lp.reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={handleSubmit} className="row g-4">
        {/* Section 1: Basic Identity */}
        <div className="col-12">
          <h6 className="fw-bold text-primary mb-3">1. Personal & Contact Information</h6>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Full Name *</label>
              <input
                type="text"
                name="full_name"
                className="form-control"
                value={profile.full_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Email Address (Registered)</label>
              <input
                type="email"
                className="form-control bg-light"
                value={profile.email}
                disabled
              />
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Phone Number</label>
              <input
                type="tel"
                name="phone"
                className="form-control"
                value={profile.phone}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Date of Birth</label>
              <input
                type="date"
                name="date_of_birth"
                className="form-control"
                value={profile.date_of_birth}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-2">
              <label className="form-label small fw-semibold">Gender</label>
              <select
                name="gender"
                className="form-select"
                value={profile.gender}
                onChange={handleChange}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="col-md-2">
              <label className="form-label small fw-semibold">Blood Group</label>
              <select
                name="blood_group"
                className="form-select"
                value={profile.blood_group}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Health Notes */}
        <div className="col-12 pt-3 border-top">
          <h6 className="fw-bold text-primary mb-3">2. Health Notes</h6>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label small fw-semibold">
                Personal Health Notes, Allergies &amp; Conditions
              </label>
              <textarea
                rows="4"
                name="notes"
                className="form-control"
                placeholder="Enter allergies (e.g. Penicillin allergy, Aspirin allergy), conditions (e.g. stomach ulcer, high blood pressure, pregnancy, kidney/liver disease), or delivery preferences. PharmaGo AI uses this to lock unsafe medicines for your safety."
                value={profile.notes}
                onChange={handleChange}
              ></textarea>
            </div>
          </div>
        </div>

        <div className="col-12 mt-4 text-end">
          <button
            type="submit"
            className="btn btn-pharmago px-5 py-2 rounded-pill fw-semibold"
            disabled={saving}
          >
            {saving ? 'Saving Records...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PersonalProfile;
