import { useState } from 'react';
import { inquiryService } from '../services/api';
import './Inquiry.css';

const initialForm = {
  full_name: '',
  email: '',
  phone: '',
  address: '',
  notes: '',
};

export default function Inquiry() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [inquiryId, setInquiryId] = useState('');

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    setInquiryId('');

    try {
      const response = await inquiryService.submit(form);

      if (response.data.success) {
        setSuccess('Your inquiry was submitted. Our admin team will call you right away.');
        setInquiryId(response.data.data.id);
        setForm(initialForm);
      } else {
        setError(response.data.message || 'Failed to submit inquiry');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit inquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="inquiry-page">
      <section className="inquiry-shell">
        <div className="inquiry-copy">
          <p className="inquiry-kicker">Inquiry</p>
          <h1>Tell us what cargo you need help with</h1>
          <p>
            Phone number is required so the admin can call right away. Email is optional for written follow-up.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="inquiry-form">
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="full_name">Full Name</label>
              <input
                id="full_name"
                type="text"
                value={form.full_name}
                onChange={(e) => updateField('full_name', e.target.value)}
                placeholder="Juan Dela Cruz"
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="juan@example.com"
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="+63 912 345 6789"
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="address">Address</label>
              <input
                id="address"
                type="text"
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="Complete address or city"
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="notes">Inquiry Notes</label>
            <textarea
              id="notes"
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Cargo type, quantity, destination, schedule, and other details"
              rows="4"
              disabled={loading}
              required
            />
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {success && (
            <div className="alert alert-success">
              {success}
              {inquiryId && <strong> Inquiry ID: {inquiryId}</strong>}
            </div>
          )}

          <button type="submit" className="inquiry-submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Inquiry'}
          </button>
        </form>
      </section>
    </div>
  );
}
