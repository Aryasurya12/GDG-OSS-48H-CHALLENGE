const express = require('express');
const router = express.Router();
const events = require('../data/events.json');

// Mock database for registrations
const registrations = [];

// POST /api/register
router.post('/', (req, res) => {
  const { name, email, college, eventId } = req.body;

  if (!name || !email || !college || !eventId) {
    return res
      .status(400)
      .json({ error: 'Missing required fields: name, email, college, eventId' });
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  // Prevent duplicate registration: same email registering twice for the same event
  const alreadyRegistered = registrations.find(
    (r) => r.email.toLowerCase() === email.toLowerCase() && r.eventId === eventId
  );
  if (alreadyRegistered) {
    return res
      .status(409)
      .json({ error: 'This email is already registered for this event' });
  }

  // Find the event and make sure it exists and isn't already full
  const event = events.find((e) => e.id === eventId);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }
  if (event.registeredCount >= event.capacity) {
    return res.status(409).json({ error: 'This event is already full' });
  }

  const newRegistration = {
    id: `reg-${Date.now()}`,
    name,
    email,
    college,
    eventId,
    registeredAt: new Date().toISOString(),
  };

  registrations.push(newRegistration);

  // Keep the event's registeredCount in sync so capacity reflects reality
  event.registeredCount += 1;

  res.status(201).json({ message: 'Registration successful', registration: newRegistration });
});

module.exports = router;