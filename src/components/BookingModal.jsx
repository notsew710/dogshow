import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, PawPrint, X } from 'lucide-react';
import { SERVICES } from '../data/content.js';

function getTodayValue() {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  return new Date(today.getTime() - offset * 60 * 1000).toISOString().slice(0, 10);
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export default function BookingModal({ initialService, onClose }) {
  const [fields, setFields] = useState({
    service: initialService || 'grooming',
    date: '',
    name: '',
    email: '',
    pet: '',
    notes: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const closeRef = useRef(null);
  const today = getTodayValue();

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  const update = (key) => (event) => {
    setFields((current) => ({ ...current, [key]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  const serviceName = SERVICES.find((service) => service.id === fields.service)?.name || 'visit';

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <button ref={closeRef} type="button" className="modal-close" onClick={onClose} aria-label="Close booking dialog">
          <X size={20} />
        </button>

        {!submitted ? (
          <div className="booking-modal__body">
            <div className="eyebrow">Book a visit</div>
            <h2 id="booking-title" className="modal-title">
              Let’s make a <em>date.</em>
            </h2>
            <p className="modal-lede">
              Tell us a little about your animal and we’ll match you with the right person. Every visit starts with a
              free, no-rush hello.
            </p>

            <form className="booking-form" onSubmit={handleSubmit}>
              <label className="field">
                <span>Service</span>
                <select value={fields.service} onChange={update('service')} required>
                  {SERVICES.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name} · {service.price}
                    </option>
                  ))}
                </select>
              </label>

              <div className="form-row">
                <label className="field">
                  <span>Preferred day</span>
                  <input type="date" value={fields.date} min={today} onChange={update('date')} required />
                </label>
                <label className="field">
                  <span>Your name</span>
                  <input type="text" value={fields.name} onChange={update('name')} placeholder="Maya Patel" autoComplete="name" required />
                </label>
              </div>

              <div className="form-row">
                <label className="field">
                  <span>Email</span>
                  <input
                    type="email"
                    value={fields.email}
                    onChange={update('email')}
                    placeholder="maya@example.com"
                    autoComplete="email"
                    required
                  />
                </label>
                <label className="field">
                  <span>Pet’s name</span>
                  <input type="text" value={fields.pet} onChange={update('pet')} placeholder="Juniper" required />
                </label>
              </div>

              <label className="field">
                <span>
                  Anything we should know? <small>Optional</small>
                </span>
                <textarea
                  rows={2}
                  value={fields.notes}
                  onChange={update('notes')}
                  placeholder="Nervous around clippers, loves peanut butter..."
                />
              </label>

              <button type="submit" className="btn btn-primary btn-full">
                <span>Request this visit</span>
                <span className="btn-icon">
                  <ArrowRight size={17} strokeWidth={2.4} />
                </span>
              </button>
              <p className="form-note">
                This is a request, not a confirmed time. A real human replies within one business day.
              </p>
            </form>
          </div>
        ) : (
          <div className="booking-success">
            <div className="success-icon">
              <Check size={34} strokeWidth={2.6} />
            </div>
            <div className="eyebrow eyebrow--center">Request received</div>
            <h2 id="booking-title" className="modal-title">
              You’re on the list, <em>{fields.name.split(' ')[0]}.</em>
            </h2>
            <p className="modal-lede">
              We’ve got your request for <strong>{serviceName}</strong> on <strong>{formatDate(fields.date)}</strong>.
              We’ll email <strong>{fields.email}</strong> within one business day to confirm the time.
            </p>
            <div className="success-pet">
              <span className="success-pet__icon">
                <PawPrint size={20} />
              </span>
              <p>Biscuit has already picked out a welcome treat for {fields.pet || 'your best friend'}.</p>
            </div>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              <span>Back to the site</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
