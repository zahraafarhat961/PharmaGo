import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const RefillReminderManagement = () => {
  const [refills, setRefills] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRefills = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/refills');
      if (res.data.success) {
        setRefills(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching refills:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRefills();
  }, []);

  const handleUpdateStatus = async (id, status, notes) => {
    try {
      await api.put(`/admin/refills/${id}/status`, {
        status,
        notification_notes: notes || 'Medication batch prepared and ready for customer dispatch.'
      });
      fetchRefills();
    } catch (err) {
      alert('Failed to update refill status.');
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="card pharmago-card p-4 text-white" style={{ background: 'var(--pg-gradient)' }}>
        <h3 className="fw-bold mb-1">Refill Reminder Management</h3>
        <p className="text-white-50 mb-0 small">
          Supervise chronic patient refill schedules, monitor upcoming exhaustion dates, and prepare recurring medication supplies.
        </p>
      </div>

      {/* Refills Table */}
      <div className="card pharmago-card p-4 shadow-sm">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        ) : refills.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-alarm fs-1 d-block mb-2"></i>
            <h6>No Refill Reminders Registered</h6>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Patient</th>
                  <th>Medication</th>
                  <th>Dosage / Schedule</th>
                  <th>Next Refill Due</th>
                  <th>Days Remaining</th>
                  <th>Status</th>
                  <th>Fulfillment Actions</th>
                </tr>
              </thead>
              <tbody>
                {refills.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong className="text-dark d-block">{r.customer_name}</strong>
                      <small className="text-muted">{r.customer_phone}</small>
                    </td>
                    <td className="fw-bold">{r.medication_name}</td>
                    <td>
                      <span>{r.dosage}</span>
                      <small className="text-muted d-block">{r.frequency} ({r.reminder_time})</small>
                    </td>
                    <td className="fw-semibold text-danger">{r.next_refill_date}</td>
                    <td>
                      <span className={`badge ${r.days_until_refill <= 3 ? 'bg-danger' : r.days_until_refill <= 7 ? 'bg-warning text-dark' : 'bg-success'}`}>
                        {r.days_until_refill <= 0 ? 'Refill Due Today' : `In ${r.days_until_refill} days`}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${r.status === 'active' ? 'bg-success-subtle text-success' : 'bg-secondary'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <button
                          onClick={() => handleUpdateStatus(r.id, 'completed', 'Refill filled & dispensed by pharmacy.')}
                          className="btn btn-sm btn-outline-success py-0 px-2"
                          title="Mark Dispensed / Fulfilled"
                        >
                          <i className="bi bi-check2 me-1"></i> Mark Fulfilled
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(r.id, 'active', 'Reminder: your refill is waiting at the pharmacy.')}
                          className="btn btn-sm btn-outline-primary py-0 px-2"
                          title="Send Ready Alert"
                        >
                          <i className="bi bi-bell"></i> Notify
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default RefillReminderManagement;
