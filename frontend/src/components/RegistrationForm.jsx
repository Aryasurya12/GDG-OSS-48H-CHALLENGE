import React, { useState } from 'react';
import { registerForEvent } from '../services/api';
import './RegistrationForm.css';

const RegistrationForm = ({ eventId, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    college: '',
  });
  const [status, setStatus] = useState('idle'); // idle, loading, success, error, duplicate
  const [errorMessage, setErrorMessage] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email';
    }

    if (!formData.college.trim()) {
      errors.college = 'College/Organization is required';
    } else if (formData.college.trim().length < 2) {
      errors.college = 'College/Organization must be at least 2 characters';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear validation error for this field when user starts typing
    if (validationErrors[name]) {
      setValidationErrors({ ...validationErrors, [name]: '' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    try {
      await registerForEvent({ ...formData, eventId });
      setStatus('success');
      if (onSuccess) onSuccess();
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Registration failed. Please try again.';

      if (error.response?.status === 409) {
        setStatus('duplicate');
        setErrorMessage('You are already registered for this event');
      } else {
        setStatus('error');
        setErrorMessage(errorMsg);
      }
    }
  };

  if (status === 'success') {
    return (
      <div className="registration-success">
        <h3>Registration Successful!</h3>
        <p>Thank you for registering! We look forward to seeing you there.</p>
      </div>
    );
  }

  return (
    <form className="registration-form" onSubmit={handleSubmit}>
      <h3>Register for Event</h3>

      {status === 'error' && <div className="error-message">{errorMessage}</div>}
      {status === 'duplicate' && <div className="error-message">{errorMessage}</div>}

      <div className="form-group">
        <label htmlFor="name">Full Name</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g., John Doe"
          required
          disabled={status === 'loading'}
          aria-invalid={!!validationErrors.name}
          aria-describedby={validationErrors.name ? 'name-error' : undefined}
        />
        {validationErrors.name && (
          <span id="name-error" style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>
            {validationErrors.name}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="email">Email Address</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="e.g., you@example.com"
          required
          disabled={status === 'loading'}
          aria-invalid={!!validationErrors.email}
          aria-describedby={validationErrors.email ? 'email-error' : undefined}
        />
        {validationErrors.email && (
          <span id="email-error" style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>
            {validationErrors.email}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="college">College / Organization</label>
        <input
          type="text"
          id="college"
          name="college"
          value={formData.college}
          onChange={handleChange}
          placeholder="e.g., State University"
          required
          disabled={status === 'loading'}
          aria-invalid={!!validationErrors.college}
          aria-describedby={validationErrors.college ? 'college-error' : undefined}
        />
        {validationErrors.college && (
          <span id="college-error" style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>
            {validationErrors.college}
          </span>
        )}
      </div>

      <button
        type="submit"
        className="btn-primary submit-btn"
        disabled={status === 'loading' || Object.keys(validationErrors).length > 0}
        aria-busy={status === 'loading'}
      >
        {status === 'loading' ? 'Registering...' : 'Register'}
      </button>
    </form>
  );
};

export default RegistrationForm;
