const request = require('supertest');
const app = require('../src/server');

describe('Registrations API', () => {
  // Reset registrations before each test
  beforeEach(async () => {
    if (process.env.NODE_ENV === 'test') {
      await request(app).post('/api/register/__reset__');
    }
  });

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

    it('should return 400 for name too short', async () => {
      const res = await request(app).post('/api/register').send({
        name: 'A',
        email: 'test@example.com',
        college: 'Test University',
        eventId: 'event-001',
      });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error).toContain('Name must be between 2 and 100 characters');
    });

    it('should return 400 for college too short', async () => {
      const res = await request(app).post('/api/register').send({
        name: 'Test Student',
        email: 'test@example.com',
        college: 'X',
        eventId: 'event-001',
      });

      expect(res.statusCode).toEqual(400);
      expect(res.body.error).toContain('College/Organization must be between 2 and 100 characters');
    });

    it('should prevent duplicate registration for same email and event', async () => {
      const registrationData = {
        name: 'Test Student',
        email: 'duplicate@example.com',
        college: 'Test University',
        eventId: 'event-001',
      };

      // First registration should succeed
      const res1 = await request(app).post('/api/register').send(registrationData);
      expect(res1.statusCode).toEqual(201);

      // Second registration with same email and event should fail
      const res2 = await request(app).post('/api/register').send(registrationData);
      expect(res2.statusCode).toEqual(409);
      expect(res2.body).toHaveProperty('error', 'You are already registered for this event');
    });

    it('should allow duplicate email for different events', async () => {
      const email = 'sameemail@example.com';

      const res1 = await request(app).post('/api/register').send({
        name: 'Test Student',
        email,
        college: 'Test University',
        eventId: 'event-001',
      });

      const res2 = await request(app).post('/api/register').send({
        name: 'Test Student',
        email,
        college: 'Test University',
        eventId: 'event-002',
      });

      expect(res1.statusCode).toEqual(201);
      expect(res2.statusCode).toEqual(201);
    });

    it('should normalize email to lowercase for duplicate checking', async () => {
      const res1 = await request(app).post('/api/register').send({
        name: 'Test Student',
        email: 'Test@Example.COM',
        college: 'Test University',
        eventId: 'event-001',
      });

      const res2 = await request(app).post('/api/register').send({
        name: 'Test Student',
        email: 'test@example.com',
        college: 'Test University',
        eventId: 'event-001',
      });

      expect(res1.statusCode).toEqual(201);
      expect(res2.statusCode).toEqual(409);
    });
  });
});
