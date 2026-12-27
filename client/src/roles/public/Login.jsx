import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '';
  const sessionStatus = searchParams.get('session');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setErrorMsg('');
    setLoading(true);

    try {
      const data = await login(email, password);
      if (redirectUrl) {
        navigate(redirectUrl);
      } else if (data.user.role === 'admin' || data.user.role === 'pharmacist') {
        navigate('/admin/dashboard');
      } else if (data.user.role === 'customer') {
        navigate('/customer/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-5 min-vh-100 d-flex align-items-center" style={{ backgroundColor: 'var(--sky)' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-5 col-md-8">
            <div className="card pharmago-card border-0 shadow-none p-4 p-md-5 bg-white">
              <div className="text-center mb-4">
                <div className="ng-ico mx-auto mb-3">
                  <i className="bi bi-capsule"></i>
                </div>
                <h3 className="fw-bold mb-1">Welcome to PharmaGo</h3>
                <p className="small" style={{ color: 'var(--muted)' }}>Log in to manage orders, health tools, and clinical consultations</p>
              </div>

              {sessionStatus === 'expired' && (
                <div className="alert alert-warning py-2 small d-flex align-items-center gap-2" role="alert">
                  <i className="bi bi-clock-history"></i>
                  <span>Your session has expired. Please sign in again.</span>
                </div>
              )}

              {errorMsg && (
                <div className="alert alert-danger py-2 small d-flex align-items-center gap-2" role="alert">
                  <i className="bi bi-exclamation-triangle-fill"></i>
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label small fw-semibold">Email Address</label>
                  <div className="input-group">
                    <span className="input-group-text bg-white"><i className="bi bi-envelope text-muted"></i></span>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>

                <div>
                  <div className="d-flex justify-content-between">
                    <label className="form-label small fw-semibold">Password</label>
                  </div>
                  <div className="input-group">
                    <span className="input-group-text bg-white"><i className="bi bi-lock text-muted"></i></span>
                    <input
                      type="password"
                      className="form-control"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <button
                    type="submit"
                    className="btn btn-pharmago w-100 py-2 rounded-pill fw-semibold"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Authenticating...
                      </>
                    ) : (
                      'Sign In'
                    )}
                  </button>
                </div>
              </form>

              <div className="text-center mt-4 pt-3 border-top small text-muted">
                Don't have an account yet?{' '}
                <Link to="/signup" className="text-primary fw-semibold text-decoration-none">
                  Create an Account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
