const express = require('express');
const router = express.Router();

// Mock database for registrations
let registrations = [];

// Helper function to validate email
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Helper function to trim and validate strings
const isValidString = (str) => typeof str === 'string' && str.trim().length > 0;

// POST /api/register
router.post('/', (req, res) => {
  const { name, email, college, eventId } = req.body;

  // Validate required fields
  if (
    !isValidString(name) ||
    !isValidString(email) ||
    !isValidString(college) ||
    !isValidString(eventId)
  ) {
    return res.status(400).json({
      error: 'Missing or invalid required fields: name, email, college, eventId',
    });
  }

  // Validate email format
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  // Validate name length
  if (name.trim().length < 2 || name.trim().length > 100) {
    return res.status(400).json({ error: 'Name must be between 2 and 100 characters' });
  }

  // Validate college/organization length
  if (college.trim().length < 2 || college.trim().length > 100) {
    return res.status(400).json({ error: 'College/Organization must be between 2 and 100 characters' });
  }

  // Check for duplicate registration (same email + same event)
  const existingRegistration = registrations.find(
    (reg) => reg.email.toLowerCase() === email.toLowerCase() && reg.eventId === eventId
  );

  if (existingRegistration) {
    return res.status(409).json({
      error: 'You are already registered for this event',
    });
  }

  const newRegistration = {
    id: `reg-${Date.now()}`,
    name: name.trim(),
    email: email.toLowerCase(),
    college: college.trim(),
    eventId,
    registeredAt: new Date().toISOString(),
  };

  registrations.push(newRegistration);

  res.status(201).json({
    message: 'Registration successful',
    registration: newRegistration,
  });
});

// Helper endpoint to reset registrations (for testing only)
if (process.env.NODE_ENV === 'test') {
  router.post('/__reset__', (req, res) => {
    registrations = [];
    res.status(200).json({ message: 'Registrations reset' });
  });
}

module.exports = router;

