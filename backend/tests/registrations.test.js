const request = require('supertest');
const app = require('../src/server');

describe('Registrations API', () => {
  describe('POST /api/register', () => {
    it('should successfully register with valid data', async () => {
      const res = await request(app).post('/api/register').send({
        name: 'Test Student',
        email: 'test@example.com',
        college: 'Test University',
        eventId: 'event-001',
      });

      expect(res.statusCode).toEqual(201);
      expect(res.body).toHaveProperty('message', 'Registration successful');
      expect(res.body.registration).toHaveProperty('id');
      expect(res.body.registration.name).toEqual('Test Student');
    });

    it('should return 400 when missing required fields', async () => {
      const res = await request(app).post('/api/register').send({
        name: 'Test Student',
        // email is missing
        college: 'Test University',
        eventId: 'event-001',
      });

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('error');
    });

    it('should return 400 for invalid email', async () => {
      const res = await request(app).post('/api/register').send({
        name: 'Test Student',
        email: 'not-an-email',
        college: 'Test University',
        eventId: 'event-001',
      });

      expect(res.statusCode).toEqual(400);
      expect(res.body).toHaveProperty('error', 'Invalid email format');
    });

    it('should return 409 when the same email registers twice for the same event', async () => {
      const registrationData = {
        name: 'Test Student',
        email: 'duplicate@example.com',
        college: 'Test University',
        eventId: 'event-002',
      };

      // First registration should succeed
      const firstRes = await request(app).post('/api/register').send(registrationData);
      expect(firstRes.statusCode).toEqual(201);

      // Second registration with the same email + eventId should be blocked
      const secondRes = await request(app).post('/api/register').send(registrationData);
      expect(secondRes.statusCode).toEqual(409);
      expect(secondRes.body).toHaveProperty(
        'error',
        'This email is already registered for this event'
      );
    });
  });
});